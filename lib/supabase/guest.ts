import { createClient } from './client';
import { captchaMessage, getCaptchaToken } from '@/lib/captcha';

/**
 * Makes sure this browser has a session before posting, without asking for an account.
 * Supabase's anonymous sign-in gives the browser an invisible guest ID (no email, no password);
 * the database's per-person rules (one review per TA per course, 5 a day) apply to that ID.
 * Runs in the browser so Supabase's per-IP sign-in limit sees each visitor, not our server.
 *
 * Every new guest ID needs to pass the "are you human" check (lib/captcha.ts) when it's set up,
 * so someone clearing cookies to rate again, or a script, gets stopped there.
 * Returns an error message, or null when ready.
 */
let pending: Promise<string | null> | null = null;

export function ensureGuest(): Promise<string | null> {
  // The review form and its buttons can ask at the same moment; share one check.
  pending ??= start().finally(() => {
    pending = null;
  });
  return pending;
}

async function start(): Promise<string | null> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (session) return null;
  try {
    const captchaToken = await getCaptchaToken('guest');
    const { error } = await supabase.auth.signInAnonymously({ options: { captchaToken } });
    if (error) return captchaMessage(error) ?? 'Posting is unavailable right now. Please try again in a few minutes.';
    return null;
  } catch (err) {
    return captchaMessage(err) ?? 'Posting is unavailable right now. Please try again in a few minutes.';
  }
}
