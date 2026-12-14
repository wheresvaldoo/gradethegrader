'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { isAllowedEmail } from '@/lib/constants';
import { captchaMessage, getCaptchaToken } from '@/lib/captcha';

export default function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/';

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setInfo('');
    setUnconfirmed(false);
    if (!isAllowedEmail(email)) return setError('Use your @vanderbilt.edu email address.');
    setLoading(true);
    const supabase = createClient();
    let captchaToken: string | undefined;
    try {
      captchaToken = await getCaptchaToken('login');
    } catch (err) {
      setLoading(false);
      return setError(captchaMessage(err)!);
    }
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password, options: { captchaToken } });
    setLoading(false);
    if (error) {
      const checkMsg = captchaMessage(error);
      if (checkMsg) return setError(checkMsg);
      if (/not confirmed/i.test(error.message)) {
        setUnconfirmed(true);
        return setError('Please verify your email first. Check your inbox for the link.');
      }
      return setError('Incorrect email or password.');
    }
    router.replace(safeNext);
    router.refresh();
  }

  async function resend() {
    const supabase = createClient();
    let captchaToken: string | undefined;
    try {
      captchaToken = await getCaptchaToken('resend');
    } catch (err) {
      return setError(captchaMessage(err)!);
    }
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: `${window.location.origin}/auth/callback`, captchaToken },
    });
    setInfo(error ? 'Couldn’t resend right now. Try again shortly.' : 'Verification email sent.');
  }

  async function forgot() {
    if (!isAllowedEmail(email)) return setError('Enter your @vanderbilt.edu email above first.');
    const supabase = createClient();
    let captchaToken: string | undefined;
    try {
      captchaToken = await getCaptchaToken('reset');
    } catch (err) {
      return setError(captchaMessage(err)!);
    }
    await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      captchaToken,
    });
    setInfo('If that account exists, a password reset link is on its way.');
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-5">
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" className="input" placeholder="you@vanderbilt.edu" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div>
        <div className="flex items-baseline justify-between">
          <label className="label" htmlFor="password">Password</label>
          <button type="button" onClick={forgot} className="text-xs text-navy-600 hover:underline dark:text-paper">Forgot password?</button>
        </div>
        <input id="password" type="password" autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      {error && <p className="text-sm text-alert-600 dark:text-alert-300">{error}</p>}
      {unconfirmed && (
        <button type="button" onClick={resend} className="text-sm link font-medium dark:text-paper">
          Resend verification email
        </button>
      )}
      {info && <p className="text-sm text-green-700 dark:text-green-400">{info}</p>}
      <button className="btn-gold w-full py-3" disabled={loading}>{loading ? 'Logging in…' : 'Log in'}</button>
    </form>
  );
}
