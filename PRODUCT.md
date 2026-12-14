# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: Vanderbilt students who have been assigned a teaching assistant (TA), usually without any choice in the matter, and want to know what to expect before or early in the semester. They look up their TA by name, course code, or department, read what earlier students said, and plan around it (go to office hours early, start problem sets sooner, read rubrics closely). They also return after the semester to grade their own TAs.

Secondary: the TAs themselves, who will likely read reviews about themselves. Wording and presentation should stay fair and constructive so a TA could learn from the feedback.

Moderators (admin role) review reported comments, approve submitted TAs, and delete reviews.

## Product Purpose

Help students understand the TA they've been given: how clearly they explain, how helpful their office hours and feedback are, how fairly they grade, and how approachable they are. Success means a student arrives knowing what they're getting into and leaves with something practical to do about it.

It is explicitly not a tool for switching sections, picking TAs, or ranking people.

## Positioning

The site turns the usual direction around: TAs grade students all semester, and here students grade the TA. Averages are shown as letter grades with their star equivalents (5★ = A, 4★ = B, 3★ = C, 2★ = D, 1★ = F, with pluses and minuses for averages in between), and the scale is always explained where grades appear.

## Operating Context

Used on phones and laptops, often while checking a schedule or course registration, or at the start of a semester. Reviews are written after time spent with the TA. Accounts and data live in Supabase; the site is a Next.js app deployed on Vercel.

## Capabilities and Constraints

- No sign-up or login for students (owner decision, like Rate My Professors): students may not trust a new site with a password, and logins discourage posting. Each browser posts under an invisible guest session; limits apply per browser. A Cloudflare Turnstile check, invisible unless something looks off, gates each new guest session so clearing cookies to rate again is slow and scripts are stopped. Only moderators have accounts (@vanderbilt.edu, verified).
- Reviews are anonymous: the author is never shown to anyone.
- One review per TA per course and at most 5 reviews per day, per browser (guest session).
- Ratings: 1–5 stars for Clarity, Helpfulness, Grading Fairness, and Approachability; "Would take again?" yes/no; optional comment up to 500 characters.
- A TA's averages appear only after 3 reviews; before that the site says "Not enough reviews yet." Review counts appear next to every average.
- Comments pass a basic profanity and personal-attack filter before submission. Reviews can be reported (personal attack, inappropriate, spam, other) and voted helpful or not helpful.
- Students can submit missing TAs; new TAs wait in an admin approval queue.
- Dark mode is supported.
- Scope: Vanderbilt only for now, but expanding to other colleges later is possible, so avoid building things that could only ever work for one school.

## Brand Commitments

- Name: GradeTheGrader.
- Voice: plain, direct, student-to-student; no marketing-speak. Example headline: "Your TA grades you all semester. Here's how they did."
- Owner-requested identity: navy and gold colors, and letter grades (with a star equivalent) as the core of the report. The owner asked for a bold, unique look and asked for a notebook-paper background with cream boxes for the TAs and a student, academic feel, and chose the exam-book direction: grades written in pen and circled (see DESIGN.md).
- Standing reminder shown to reviewers: "Keep reviews about teaching, not personal traits."

## Evidence on Hand

Only fictional seed data (10 made-up TAs, courses, and reviews in `supabase/seed.sql`). No real reviews, testimonials, usage numbers, or university endorsement exist; never fabricate them. The site is not affiliated with Vanderbilt University.

## Product Principles

1. Set expectations; don't rank people. Every surface should help a student plan around the TA they have.
2. Fair to both sides. Feedback is about teaching, stays constructive, and is presented so the TA could learn from it.
3. Anonymous, but accountable: verified students only, one review per TA per course, with moderation behind it.
4. Grades always come with their meaning: show the letter, the stars, and how many reviews it's based on.

## Accessibility & Inclusion

No specific standard has been set yet (undecided).
