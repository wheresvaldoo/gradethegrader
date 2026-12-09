import type { Metadata } from 'next';
import LoginForm from './LoginForm';

export const metadata: Metadata = { title: 'Log in' };

export default function LoginPage({ searchParams }: { searchParams: { next?: string; error?: string; verified?: string } }) {
  return (
    <div className="mx-auto max-w-sm py-4">
      <h1 className="mb-1 text-2xl font-bold text-navy-900 dark:text-white">Welcome back</h1>
      <p className="mb-6 text-sm text-slate-600 dark:text-slate-300">Log in with your @vanderbilt.edu account.</p>
      {searchParams.verified && (
        <p className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800 dark:bg-green-900/30 dark:text-green-200">
          Email verified! You can log in now.
        </p>
      )}
      {searchParams.error && (
        <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">{searchParams.error}</p>
      )}
      <LoginForm next={searchParams.next ?? '/'} />
    </div>
  );
}
