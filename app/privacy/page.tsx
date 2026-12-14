import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Privacy Policy' };

export default function PrivacyPage() {
  return (
    <article className="prose-page mx-auto max-w-2xl">
      <h1>Privacy Policy</h1>
      <p className="text-sm text-navy-500">Template for a student project. Have it reviewed before a public launch.</p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>No account data:</strong> you don’t sign up or log in, and we never ask for your name or email. When you post, your browser gets a random guest ID (handled by Supabase Auth) stored in a cookie.</li>
        <li><strong>Content:</strong> reviews, ratings, helpful votes, and reports you submit.</li>
        <li><strong>Technical data:</strong> standard server logs (IP address, browser) kept by our hosting providers for security.</li>
        <li><strong>Bot check:</strong> before a new guest ID is created, Cloudflare Turnstile checks that you’re a person. It looks at signals from your browser and connection, usually without showing anything. It doesn’t use advertising cookies. Cloudflare’s own privacy policy covers the data it handles.</li>
      </ul>
      <h2>Anonymity</h2>
      <p>
        Reviews are displayed without any author information. The random guest ID is linked to your reviews in our database only
        to enforce one review per TA per course, rate limits, and moderation. It isn’t tied to your name or email, it’s never shown
        to other users or TAs, and the public views of the database don’t include it.
      </p>
      <h2>How we use data</h2>
      <ul>
        <li>To keep one review per TA per course and the daily limits working.</li>
        <li>To display reviews and averages.</li>
        <li>To prevent spam and abuse, and to moderate content.</li>
      </ul>
      <p>We don’t sell your data or use it for advertising.</p>
      <h2>Disclosure</h2>
      <p>We may disclose information if required by law or to respond to a credible threat to someone’s safety.</p>
      <h2>Your choices</h2>
      <p>Clearing your browser’s cookies removes the guest ID from your device. To have a review taken down, report it or contact the moderators.</p>
    </article>
  );
}
