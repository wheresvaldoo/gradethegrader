'use client';

import Link from 'next/link';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { isAllowedEmail } from '@/lib/constants';

export default function SignupForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!isAllowedEmail(email)) return setError('Only @vanderbilt.edu email addresses can sign up.');
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    if (password !== confirm) return setError('Passwords don’t match.');
    if (!agree) return setError('Please accept the Terms and Community Guidelines.');
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setLoading(false);
    if (error) {
      setError(/vanderbilt/i.test(error.message) ? 'Only @vanderbilt.edu email addresses can sign up.' : error.message);
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="card p-6 text-center">
        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-gold-100 text-2xl dark:bg-gold-400/20">✉️</div>
        <h2 className="text-lg font-semibold text-navy-900 dark:text-white">Check your inbox</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          We sent a verification link to <strong>{email}</strong>. You’ll need to verify before you can post reviews.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-5">
      <div>
        <label className="label" htmlFor="email">Vanderbilt email</label>
        <input id="email" type="email" autoComplete="email" className="input" placeholder="you@vanderbilt.edu" value={email} onChange={(e) => setEmail(e.target.value)} required />
        {email && !isAllowedEmail(email) && <p className="mt-1 text-xs text-red-600">Must end in @vanderbilt.edu</p>}
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" type="password" autoComplete="new-password" minLength={8} className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      <div>
        <label className="label" htmlFor="confirm">Confirm password</label>
        <input id="confirm" type="password" autoComplete="new-password" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
      </div>
      <label className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
        <input type="checkbox" className="mt-1 accent-navy-700" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span>
          I agree to the <Link href="/terms" className="underline">Terms</Link> and{' '}
          <Link href="/guidelines" className="underline">Community Guidelines</Link>.
        </span>
      </label>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      <button className="btn-primary w-full py-3" disabled={loading}>{loading ? 'Creating account…' : 'Sign up'}</button>
      <p className="text-center text-sm text-slate-600 dark:text-slate-300">
        Already have an account? <Link href="/login" className="font-medium text-navy-600 underline dark:text-gold-300">Log in</Link>
      </p>
    </form>
  );
}
