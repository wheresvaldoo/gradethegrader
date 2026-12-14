import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Terms of Service' };

export default function TermsPage() {
  return (
    <article className="prose-page mx-auto max-w-2xl">
      <h1>Terms of Service</h1>
      <p className="text-sm text-navy-500">Template for a student project. Have it reviewed before a public launch.</p>
      <h2>Eligibility</h2>
      <p>The site is meant for Vanderbilt students reviewing TAs they actually had. You don’t need an account to post.</p>
      <h2>Your content</h2>
      <ul>
        <li>You’re responsible for what you post. Reviews must be honest, based on your own experience, and follow the <Link href="/guidelines" className="link">Community Guidelines</Link>.</li>
        <li>You give GradeTheGrader a non-exclusive license to display your reviews on the site.</li>
        <li>We may remove any content, or block anyone from posting, at our discretion.</li>
      </ul>
      <h2>Prohibited conduct</h2>
      <ul>
        <li>Harassment, defamation, threats, hate speech, or sharing personal information.</li>
        <li>Fake reviews, reviewing a TA you didn’t have, automated posting, or attempts to bypass limits (for example, clearing cookies to post again).</li>
        <li>Attempting to identify anonymous reviewers.</li>
      </ul>
      <h2>No warranty</h2>
      <p>Reviews are student opinions. GradeTheGrader does not verify them and is provided “as is”, without warranties.</p>
      <h2>Changes</h2>
      <p>We may update these terms. Continuing to use the site means you accept the updated terms.</p>
    </article>
  );
}
