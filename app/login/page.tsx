import type { Metadata } from 'next';
import LoginForm from './LoginForm';

export const metadata: Metadata = { title: 'Moderator log in' };

export default function LoginPage({ searchParams }: { searchParams: { next?: string; error?: string; verified?: string } }) {
  return (
    <div className="mx-auto max-w-sm py-4">
      <h1 className="mb-1 font-serif text-2xl font-bold leading-tight tracking-[-0.01em] sm:text-4xl text-navy-900 dark:text-paper">Moderator log in</h1>
      <p className="mb-6 text-sm text-navy-600 dark:text-navy-200">
        Students don’t need an account: anyone can <a href="/review/new" className="link font-medium">write a review</a> without logging in. This page is
        for site moderators.
      </p>
      {searchParams.verified && (
        <p className="mb-4 rounded-[3px] bg-green-50 px-4 py-3 text-sm text-green-800 dark:bg-green-900/30 dark:text-green-200">
          Email verified! You can log in now.
        </p>
      )}
      {searchParams.error && (
        <p className="mb-4 rounded-[3px] bg-alert-500/[0.07] px-4 py-3 text-sm text-alert-700 dark:bg-alert-400/10 dark:text-alert-300">{searchParams.error}</p>
      )}
      <LoginForm next={searchParams.next ?? '/'} />
    </div>
  );
}
