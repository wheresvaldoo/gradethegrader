-- =====================================================================
-- GradeTheGrader seed data: 10 fake TAs, courses, 6 fake student accounts, reviews.
-- All names are fictional. Safe to re-run (it clears seeded rows first).
-- =====================================================================

-- Clean up previous seed run
delete from public.reviews where user_id in (select id from auth.users where email like 'seed.student%@vanderbilt.edu');
delete from auth.users where email like 'seed.student%@vanderbilt.edu';
delete from public.tas where id::text like '00000000-0000-0000-0001-%';
delete from public.courses where id::text like '00000000-0000-0000-0002-%';

-- ---------------------------------------------------------------------
-- Courses
-- ---------------------------------------------------------------------
insert into public.courses (id, code, name, department) values
  ('00000000-0000-0000-0002-000000000001', 'CS 1101',   'Programming and Problem Solving', 'Computer Science'),
  ('00000000-0000-0000-0002-000000000002', 'CS 2201',   'Program Design and Data Structures', 'Computer Science'),
  ('00000000-0000-0000-0002-000000000003', 'CS 3251',   'Intermediate Software Design', 'Computer Science'),
  ('00000000-0000-0000-0002-000000000004', 'MATH 1300', 'Accelerated Single-Variable Calculus', 'Mathematics'),
  ('00000000-0000-0000-0002-000000000005', 'MATH 2410', 'Methods of Linear Algebra', 'Mathematics'),
  ('00000000-0000-0000-0002-000000000006', 'CHEM 1601', 'General Chemistry I', 'Chemistry'),
  ('00000000-0000-0000-0002-000000000007', 'CHEM 2221', 'Organic Chemistry I', 'Chemistry'),
  ('00000000-0000-0000-0002-000000000008', 'ECON 1010', 'Principles of Macroeconomics', 'Economics'),
  ('00000000-0000-0000-0002-000000000009', 'PSY 1200',  'General Psychology', 'Psychology'),
  ('00000000-0000-0000-0002-000000000010', 'BSCI 1510', 'Introduction to Biological Sciences', 'Biological Sciences');

-- ---------------------------------------------------------------------
-- TAs (8 approved, 2 pending so the admin queue has something in it)
-- ---------------------------------------------------------------------
insert into public.tas (id, name, department, status, created_at) values
  ('00000000-0000-0000-0001-000000000001', 'Jordan Whitfield', 'Computer Science',    'approved', now() - interval '120 days'),
  ('00000000-0000-0000-0001-000000000002', 'Priya Raman',      'Computer Science',    'approved', now() - interval '110 days'),
  ('00000000-0000-0000-0001-000000000003', 'Marcus Delgado',   'Mathematics',         'approved', now() - interval '100 days'),
  ('00000000-0000-0000-0001-000000000004', 'Hannah Okafor',    'Chemistry',           'approved', now() - interval '95 days'),
  ('00000000-0000-0000-0001-000000000005', 'Ethan Brooks',     'Economics',           'approved', now() - interval '90 days'),
  ('00000000-0000-0000-0001-000000000006', 'Sofia Lindqvist',  'Psychology',          'approved', now() - interval '80 days'),
  ('00000000-0000-0000-0001-000000000007', 'Daniel Kim',       'Mathematics',         'approved', now() - interval '70 days'),
  ('00000000-0000-0000-0001-000000000008', 'Amara Mensah',     'Biological Sciences', 'approved', now() - interval '60 days'),
  ('00000000-0000-0000-0001-000000000009', 'Lucas Ferreira',   'Chemistry',           'pending',  now() - interval '2 days'),
  ('00000000-0000-0000-0001-000000000010', 'Grace Thornton',   'Computer Science',    'pending',  now() - interval '1 day');

insert into public.ta_courses (ta_id, course_id) values
  ('00000000-0000-0000-0001-000000000001', '00000000-0000-0000-0002-000000000001'),
  ('00000000-0000-0000-0001-000000000001', '00000000-0000-0000-0002-000000000002'),
  ('00000000-0000-0000-0001-000000000002', '00000000-0000-0000-0002-000000000002'),
  ('00000000-0000-0000-0001-000000000002', '00000000-0000-0000-0002-000000000003'),
  ('00000000-0000-0000-0001-000000000003', '00000000-0000-0000-0002-000000000004'),
  ('00000000-0000-0000-0001-000000000003', '00000000-0000-0000-0002-000000000005'),
  ('00000000-0000-0000-0001-000000000004', '00000000-0000-0000-0002-000000000006'),
  ('00000000-0000-0000-0001-000000000004', '00000000-0000-0000-0002-000000000007'),
  ('00000000-0000-0000-0001-000000000005', '00000000-0000-0000-0002-000000000008'),
  ('00000000-0000-0000-0001-000000000006', '00000000-0000-0000-0002-000000000009'),
  ('00000000-0000-0000-0001-000000000007', '00000000-0000-0000-0002-000000000005'),
  ('00000000-0000-0000-0001-000000000008', '00000000-0000-0000-0002-000000000010'),
  ('00000000-0000-0000-0001-000000000009', '00000000-0000-0000-0002-000000000007'),
  ('00000000-0000-0000-0001-000000000010', '00000000-0000-0000-0002-000000000001');

-- ---------------------------------------------------------------------
-- Fake student accounts (cannot log in: random password).
-- The on_auth_user_created trigger creates their public.users rows.
-- ---------------------------------------------------------------------
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
select
  '00000000-0000-0000-0000-000000000000',
  ('00000000-0000-0000-0003-00000000000' || n)::uuid,
  'authenticated', 'authenticated',
  'seed.student' || n || '@vanderbilt.edu',
  crypt(gen_random_uuid()::text, gen_salt('bf')),
  now() - interval '200 days',
  '{"provider":"email","providers":["email"]}', '{}',
  now() - interval '200 days', now() - interval '200 days',
  '', '', '', ''
from generate_series(1, 6) as n;

-- ---------------------------------------------------------------------
-- Reviews. created_at is back-dated so the 5/day rate limit isn't hit.
-- (ta, course, student, semester, clarity, helpfulness, grading, approachability, take_again, comment, days_ago)
-- ---------------------------------------------------------------------
insert into public.reviews (ta_id, course_id, user_id, semester, clarity, helpfulness,
                            grading_fairness, approachability, would_take_again, comment, created_at)
select
  ('00000000-0000-0000-0001-0000000000' || lpad(v.ta::text, 2, '0'))::uuid,
  ('00000000-0000-0000-0002-0000000000' || lpad(v.course::text, 2, '0'))::uuid,
  ('00000000-0000-0000-0003-00000000000' || v.student)::uuid,
  v.semester, v.c, v.h, v.g, v.a, v.again, v.comment,
  now() - (v.days_ago || ' days')::interval
from (values
  -- Jordan Whitfield (5 reviews)
  (1, 1, 1, 'Fall 2026',   5, 5, 4, 5, true,  'Office hours were the best part of the course. Explains recursion with great diagrams.', 3),
  (1, 1, 2, 'Fall 2026',   4, 5, 5, 5, true,  'Always answered Piazza questions fast and gave clear feedback on projects.', 9),
  (1, 2, 3, 'Spring 2026', 5, 4, 4, 4, true,  'Lab sections were well organized. Grading rubric was clear.', 40),
  (1, 2, 4, 'Spring 2026', 4, 4, 3, 5, true,  null, 55),
  (1, 1, 5, 'Fall 2025',   5, 5, 5, 4, true,  'Made debugging sessions genuinely fun. Highly recommend going to their OH.', 120),
  -- Priya Raman (4 reviews)
  (2, 2, 1, 'Fall 2026',   5, 5, 5, 5, true,  'Incredibly patient walking through pointers and memory. Best TA I have had.', 2),
  (2, 3, 2, 'Fall 2026',   5, 4, 5, 4, true,  'Code review feedback was detailed and actually helped me improve my design.', 14),
  (2, 3, 3, 'Spring 2026', 4, 5, 4, 5, true,  'Super responsive over email and on the course forum.', 60),
  (2, 2, 6, 'Spring 2026', 5, 5, 4, 5, true,  null, 75),
  -- Marcus Delgado (4 reviews, mixed)
  (3, 4, 1, 'Fall 2026',   3, 3, 2, 3, false, 'Recitations moved too fast and problem set grading felt inconsistent.', 5),
  (3, 4, 2, 'Fall 2026',   2, 3, 3, 4, false, 'Friendly, but explanations of limits were confusing.', 12),
  (3, 5, 4, 'Spring 2026', 4, 3, 3, 3, true,  'Better in Linear Algebra than Calc. Worked examples helped.', 50),
  (3, 4, 5, 'Spring 2026', 3, 2, 2, 3, false, null, 70),
  -- Hannah Okafor (3 reviews)
  (4, 6, 3, 'Fall 2026',   5, 4, 5, 4, true,  'Lab safety briefings were thorough and pre-lab quizzes were graded fairly.', 7),
  (4, 7, 4, 'Spring 2026', 4, 5, 4, 5, true,  'Mechanism review sessions before exams saved my grade.', 45),
  (4, 6, 6, 'Spring 2026', 4, 4, 4, 4, true,  'Solid, consistent, and clear about expectations.', 80),
  -- Ethan Brooks (3 reviews)
  (5, 8, 1, 'Fall 2026',   4, 3, 4, 3, true,  'Discussion sections were useful for the graphing questions.', 20),
  (5, 8, 2, 'Fall 2026',   3, 4, 3, 4, true,  null, 25),
  (5, 8, 5, 'Spring 2026', 4, 4, 5, 3, false, 'Fair grader but office hours were often cancelled.', 65),
  -- Sofia Lindqvist (2 reviews: below threshold)
  (6, 9, 3, 'Fall 2026',   5, 5, 4, 5, true,  'Made research methods actually interesting.', 4),
  (6, 9, 4, 'Fall 2026',   4, 5, 5, 5, true,  null, 10),
  -- Daniel Kim (1 review: below threshold)
  (7, 5, 6, 'Fall 2026',   4, 4, 4, 3, true,  'Clear proofs on the board. Wish there were more practice problems.', 1)
  -- Amara Mensah: no reviews yet
) as v(ta, course, student, semester, c, h, g, a, again, comment, days_ago);

-- A few helpful/not-helpful votes and one open report for the admin dashboard
insert into public.review_votes (review_id, user_id, helpful)
select r.id, u.id, (row_number() over () % 4) <> 0
from public.reviews r
cross join (select id from public.users where email like 'seed.student%' limit 3) u
where r.comment is not null and r.user_id <> u.id;

insert into public.reports (review_id, reporter_id, reason, details)
select r.id, '00000000-0000-0000-0003-000000000006', 'other', 'Seed example: please double-check this review.'
from public.reviews r
where r.comment like 'Recitations moved too fast%';
