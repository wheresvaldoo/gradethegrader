import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Privacy Policy' };

export default function PrivacyPage() {
  return (
    <article className="prose-page mx-auto max-w-2xl">
      <h1>Privacy Policy</h1>
      <p className="text-sm text-slate-500">Template for a student project. Have it reviewed before a public launch.</p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>Account data:</strong> your @vanderbilt.edu email address and a hashed password (handled by Supabase Auth).</li>
        <li><strong>Content:</strong> reviews, ratings, helpful votes, and reports you submit.</li>
        <li><strong>Technical data:</strong> standard server logs (IP address, browser) kept by our hosting providers for security.</li>
      </ul>
      <h2>Anonymity</h2>
      <p>
        Reviews are displayed without any author information. Your account is linked to your reviews in our database only to
        enforce one review per TA per course, rate limits, and moderation. That link is never shown to other users or TAs, and
        the public views of the database don’t include it.
      </p>
      <h2>How we use data</h2>
      <ul>
        <li>To verify you’re a Vanderbilt student and operate your account.</li>
        <li>To display reviews and averages.</li>
        <li>To prevent spam and abuse, and to moderate content.</li>
      </ul>
      <p>We don’t sell your data or use it for advertising.</p>
      <h2>Disclosure</h2>
      <p>We may disclose information if required by law or to respond to a credible threat to someone’s safety.</p>
      <h2>Your choices</h2>
      <p>You can ask us to delete your account. Deleting your account deletes your reviews, votes, and reports.</p>
    </article>
  );
}
