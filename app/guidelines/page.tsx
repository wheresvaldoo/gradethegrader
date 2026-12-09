import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Community Guidelines' };

export default function GuidelinesPage() {
  return (
    <article className="prose-page mx-auto max-w-2xl">
      <h1>Community Guidelines</h1>
      <p className="rounded-xl border border-gold-300 bg-gold-50 p-4 font-semibold text-gold-700 dark:border-gold-600/50 dark:bg-gold-600/10 dark:text-gold-200">
        Keep reviews about teaching, not personal traits.
      </p>
      <p>TAs are students too. Reviews should help classmates know what to expect from a TA, and give TAs feedback they can act on.</p>
      <h2>Do</h2>
      <ul>
        <li>Describe teaching: explanations, office hours, feedback, responsiveness, grading consistency.</li>
        <li>Be specific and practical. Tell future students what to expect and how to get the most out of this TA: “Feedback on labs came back within two days, so go to office hours early in the week” is more useful than “great”.</li>
        <li>Review only TAs you actually had, for the course and semester you took.</li>
      </ul>
      <h2>Don’t</h2>
      <ul>
        <li>Comment on appearance, voice, clothing, age, gender, race, ethnicity, religion, nationality, disability, or any other personal trait.</li>
        <li>Insult, harass, threaten, or use profanity.</li>
        <li>Share personal information (phone numbers, emails, social media, schedules, where someone lives).</li>
        <li>Make claims of misconduct. Report those to your instructor, department, or the Office of Student Accountability instead.</li>
        <li>Post spam, ads, duplicate reviews, or reviews for TAs you didn’t have.</li>
      </ul>
      <h2>Reporting</h2>
      <p>
        Use the <strong>Report</strong> button on any review that breaks these guidelines. Moderators review every report and may
        remove reviews or suspend accounts.
      </p>
    </article>
  );
}
