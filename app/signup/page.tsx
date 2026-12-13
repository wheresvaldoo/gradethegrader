import type { Metadata } from 'next';
import SignupForm from './SignupForm';

export const metadata: Metadata = { title: 'Sign up' };

export default function SignupPage() {
  return (
    <div className="mx-auto max-w-sm py-4">
      <h1 className="mb-1 font-serif text-2xl font-bold leading-tight tracking-[-0.01em] sm:text-4xl text-navy-900 dark:text-paper">Create your account</h1>
      <p className="mb-6 text-sm text-navy-600 dark:text-navy-200">
        Only <strong>@vanderbilt.edu</strong> emails can join. Your reviews are always anonymous.
      </p>
      <SignupForm />
    </div>
  );
}
