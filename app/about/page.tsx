import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'About' };

export default function AboutPage() {
  return (
    <article className="prose-page mx-auto max-w-2xl">
      <h1>About RateMyTA</h1>
      <p>
        RateMyTA helps Vanderbilt students share honest, constructive feedback about teaching assistants, and helps
        other students find TAs whose teaching style fits them.
      </p>
      <h2>How it works</h2>
      <ul>
        <li>Sign up with a verified <strong>@vanderbilt.edu</strong> email address.</li>
        <li>Rate a TA from 1–5 stars on Clarity, Helpfulness, Grading Fairness, and Approachability, and say whether you’d take them again.</li>
        <li>Reviews are <strong>anonymous</strong>. Other users and TAs never see who wrote a review.</li>
        <li>Averages appear once a TA has at least 3 reviews, so one review can’t define anyone.</li>
        <li>You can post one review per TA per course, and up to 5 reviews per day.</li>
      </ul>
      <h2>Moderation</h2>
      <p>
        Comments pass through an automatic filter for profanity and personal attacks. Anyone can report a review, and
        moderators remove content that breaks the <Link href="/guidelines" className="underline">Community Guidelines</Link>.
        New TAs submitted by students are approved by a moderator before they appear.
      </p>
      <h2>Not an official site</h2>
      <p>RateMyTA is a student project and is not affiliated with or endorsed by Vanderbilt University.</p>
    </article>
  );
}
