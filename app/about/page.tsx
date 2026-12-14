import type { Metadata } from 'next';
import Link from 'next/link';
import GradeScale from '@/components/GradeScale';

export const metadata: Metadata = { title: 'About' };

export default function AboutPage() {
  return (
    <article className="prose-page mx-auto max-w-2xl">
      <h1>About GradeTheGrader</h1>
      <p>
        Most of the time you don’t get to choose your TA. You’re placed in a section, and that person explains the
        material, runs your labs, and grades your work. GradeTheGrader exists so you know what you’re getting into.
      </p>
      <p>
        Look up your TA and see how other Vanderbilt students describe their teaching: how clearly they explain things,
        how useful their office hours are, how they grade, and how easy they are to approach. Then plan for it. Maybe you go
        to office hours early, start problem sets sooner, or read the rubric closely before turning work in.
      </p>
      <h2>What it’s not</h2>
      <p>
        This isn’t a tool for switching sections or ranking people. It’s about setting expectations and sharing what
        helped, so the next group of students can make the most of the TA they have.
      </p>
      <h2>How it works</h2>
      <ul>
        <li>No account or login. Pick your TA and write a review.</li>
        <li>Rate a TA from 1–5 stars on Clarity, Helpfulness, Grading Fairness, and Approachability, and say whether you’d take them again.</li>
        <li>Reviews are <strong>anonymous</strong>. We never ask for your name or email, and nobody can see who wrote a review.</li>
        <li>Averages appear once a TA has at least 3 reviews, so one review can’t define anyone.</li>
        <li>You can post one review per TA per course, and up to 5 reviews per day, from each browser.</li>
      </ul>
      <h2 id="grading" className="scroll-mt-6">How letter grades work</h2>
      <div className="sheet not-prose mb-4 p-5">
        <GradeScale />
      </div>
      <p>
        Each category gets its own grade, and the overall grade is the average of all four. A TA with mostly 4-star
        reviews and a few 5s will land around a B+ or A−.
      </p>
      <h2>Moderation</h2>
      <p>
        Comments pass through an automatic filter for profanity and personal attacks. Anyone can report a review, and
        moderators remove content that breaks the <Link href="/guidelines" className="link">Community Guidelines</Link>.
        New TAs submitted by students are approved by a moderator before they appear.
      </p>
      <h2>Not an official site</h2>
      <p>GradeTheGrader is a student project and is not affiliated with or endorsed by Vanderbilt University.</p>
    </article>
  );
}
