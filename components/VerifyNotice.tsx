'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function VerifyNotice({ email }: { email: string }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  async function resend() {
    setStatus('sending');
    const supabase = createClient();
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setStatus(error ? 'error' : 'sent');
  }
  return (
    <div className="card border-gold-300 p-6 text-center dark:border-gold-600/50">
      <h2 className="text-lg font-semibold text-navy-900 dark:text-white">Verify your email to post</h2>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        We sent a verification link to <strong>{email}</strong>. Click it, then come back to this page.
      </p>
      <button onClick={resend} disabled={status === 'sending' || status === 'sent'} className="btn-gold mt-4">
        {status === 'sent' ? 'Email sent ✓' : status === 'sending' ? 'Sending…' : 'Resend verification email'}
      </button>
      {status === 'error' && <p className="mt-2 text-xs text-red-600">Couldn’t resend right now. Try again in a minute.</p>}
    </div>
  );
}
