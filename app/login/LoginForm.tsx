'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { isAllowedEmail } from '@/lib/constants';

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
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    setLoading(false);
    if (error) {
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
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setInfo(error ? 'Couldn’t resend right now. Try again shortly.' : 'Verification email sent.');
  }

  async function forgot() {
    if (!isAllowedEmail(email)) return setError('Enter your @vanderbilt.edu email above first.');
    const supabase = createClient();
    await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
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
          <button type="button" onClick={forgot} className="text-xs text-navy-600 hover:underline dark:text-gold-300">Forgot password?</button>
        </div>
        <input id="password" type="password" autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {unconfirmed && (
        <button type="button" onClick={resend} className="text-sm font-medium text-navy-600 underline dark:text-gold-300">
          Resend verification email
        </button>
      )}
      {info && <p className="text-sm text-green-700 dark:text-green-400">{info}</p>}
      <button className="btn-primary w-full py-3" disabled={loading}>{loading ? 'Logging in…' : 'Log in'}</button>
      <p className="text-center text-sm text-slate-600 dark:text-slate-300">
        New here? <Link href="/signup" className="font-medium text-navy-600 underline dark:text-gold-300">Create an account</Link>
      </p>
    </form>
  );
}
