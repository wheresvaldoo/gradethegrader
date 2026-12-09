import type { Metadata } from 'next';
import SignupForm from './SignupForm';

export const metadata: Metadata = { title: 'Sign up' };

export default function SignupPage() {
  return (
    <div className="mx-auto max-w-sm py-4">
      <h1 className="mb-1 text-2xl font-bold text-navy-900 dark:text-white">Create your account</h1>
      <p className="mb-6 text-sm text-slate-600 dark:text-slate-300">
        Only <strong>@vanderbilt.edu</strong> emails can join. Your reviews are always anonymous.
      </p>
      <SignupForm />
    </div>
  );
}
