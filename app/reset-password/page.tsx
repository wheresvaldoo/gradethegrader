'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    setLoading(true);
    const { error } = await createClient().auth.updateUser({ password });
    setLoading(false);
    if (error) return setError(error.message);
    router.replace('/');
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-sm py-4">
      <h1 className="mb-6 font-serif text-2xl font-bold leading-tight tracking-[-0.01em] sm:text-4xl text-navy-900 dark:text-paper">Choose a new password</h1>
      <form onSubmit={onSubmit} className="card space-y-4 p-5">
        <input type="password" className="input" placeholder="New password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="text-sm text-alert-600">{error}</p>}
        <button className="btn-gold w-full" disabled={loading}>{loading ? 'Saving…' : 'Update password'}</button>
      </form>
    </div>
  );
}
