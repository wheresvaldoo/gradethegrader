'use client';

/**
 * The "are you human" check, using Cloudflare Turnstile.
 *
 * It runs invisibly. Most visitors never see anything: Cloudflare decides from the browser
 * and connection whether things look normal. Only when something looks off (lots of requests
 * from one connection, cookies being cleared to post again, automation) does a small card
 * appear with a checkbox to tick.
 *
 * The token goes to Supabase, which verifies it with Cloudflare on its own servers before it
 * creates a guest ID or signs anyone in. Skipping the website doesn't skip the check.
 *
 * With no NEXT_PUBLIC_TURNSTILE_SITE_KEY set, this returns no token and the site works as before.
 */

type TurnstileOptions = {
  sitekey: string;
  appearance?: 'always' | 'execute' | 'interaction-only';
  action?: string;
  callback?: (token: string) => void;
  'error-callback'?: (code?: string) => boolean | void;
  'expired-callback'?: () => void;
  'timeout-callback'?: () => void;
  'unsupported-callback'?: () => void;
  'before-interactive-callback'?: () => void;
};

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: TurnstileOptions) => string | undefined;
      remove: (id: string) => void;
    };
  }
}

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

export class CaptchaError extends Error {
  constructor(public reason: 'cancelled' | 'failed' | 'unavailable') {
    super(reason);
  }
}

let scriptPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SCRIPT_SRC;
    s.async = true;
    s.onload = () => (window.turnstile ? resolve() : reject(new CaptchaError('unavailable')));
    s.onerror = () => {
      scriptPromise = null;
      s.remove();
      reject(new CaptchaError('unavailable'));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

function buildOverlay() {
  const root = document.createElement('div');
  root.setAttribute('data-captcha', '');
  // Hidden until Cloudflare asks for a click. The widget has to sit in the page to run, so this
  // hides it with opacity rather than display:none.
  root.className =
    'pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-navy-950/60 p-4 opacity-0 transition-opacity duration-150';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `
    <div role="dialog" tabindex="-1" aria-modal="true" aria-labelledby="captcha-title" class="card outline-none w-full max-w-sm p-5 text-navy-900 dark:text-paper">
      <p class="caption text-navy-500 dark:text-navy-200">Before you post</p>
      <h2 id="captcha-title" class="mt-1 font-serif text-2xl font-bold">Quick check</h2>
      <p class="mt-2 text-sm text-navy-700 dark:text-navy-100">There’s been a lot of activity from this connection. Tick the box so we know you’re a person, not a bot.</p>
      <div data-slot class="mt-4 flex min-h-[65px] justify-center"></div>
      <div class="mt-4 flex justify-end">
        <button type="button" data-cancel class="btn">Cancel</button>
      </div>
    </div>`;
  document.body.appendChild(root);
  return {
    root,
    slot: root.querySelector<HTMLElement>('[data-slot]')!,
    cancel: root.querySelector<HTMLButtonElement>('[data-cancel]')!,
    show() {
      root.classList.remove('opacity-0', 'pointer-events-none');
      root.removeAttribute('aria-hidden');
      root.querySelector<HTMLElement>('[role=dialog]')?.focus();
    },
  };
}

/** Returns a single-use token, or undefined when the check isn't set up. Throws CaptchaError. */
export async function getCaptchaToken(action: string): Promise<string | undefined> {
  const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (!sitekey) return undefined;

  await loadScript();
  const ts = window.turnstile!;
  const ui = buildOverlay();
  let widgetId: string | undefined;
  let onKey: ((e: KeyboardEvent) => void) | undefined;

  try {
    return await new Promise<string>((resolve, reject) => {
      const fail = (reason: CaptchaError['reason']) => () => reject(new CaptchaError(reason));
      ui.cancel.addEventListener('click', fail('cancelled'));
      onKey = (e) => {
        if (e.key === 'Escape' && !ui.root.hasAttribute('aria-hidden')) reject(new CaptchaError('cancelled'));
      };
      document.addEventListener('keydown', onKey);
      widgetId = ts.render(ui.slot, {
        sitekey,
        action,
        appearance: 'interaction-only',
        callback: resolve,
        'before-interactive-callback': ui.show,
        'error-callback': () => {
          reject(new CaptchaError('failed'));
          return true;
        },
        'expired-callback': fail('failed'),
        'timeout-callback': fail('failed'),
        'unsupported-callback': fail('unavailable'),
      });
    });
  } finally {
    if (onKey) document.removeEventListener('keydown', onKey);
    if (widgetId) {
      try {
        ts.remove(widgetId);
      } catch {
        /* already gone */
      }
    }
    ui.root.remove();
  }
}

/** Plain-language message for a failed check or a Supabase auth error caused by one. */
export function captchaMessage(err: unknown): string | null {
  if (err instanceof CaptchaError) {
    if (err.reason === 'cancelled') return 'Please finish the quick check to continue.';
    if (err.reason === 'unavailable')
      return 'The quick check couldn’t load. If you use an ad or script blocker, allow challenges.cloudflare.com and try again.';
    return 'The quick check didn’t go through. Please try again.';
  }
  const e = err as { status?: number; code?: string; message?: string } | null;
  if (!e) return null;
  if (e.status === 429 || e.code === 'over_request_rate_limit' || /rate limit/i.test(e.message ?? ''))
    return 'Too many tries from this connection. Wait a bit and try again.';
  if (e.code === 'captcha_failed' || /captcha/i.test(e.message ?? ''))
    return 'The quick check didn’t go through. Refresh the page and try again.';
  return null;
}
