-- =====================================================================
-- GradeTheGrader schema
-- Tables: users, tas, courses, ta_courses, reviews, reports, review_votes
-- Run in the Supabase SQL editor (or `supabase db push`).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- USERS (profile row mirrored from auth.users)
-- ---------------------------------------------------------------------
create table if not exists public.users (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null unique,
  role        text not null default 'student' check (role in ('student', 'admin')),
  created_at  timestamptz not null default now()
);

-- Only @vanderbilt.edu addresses may sign up (enforced server-side, not just in the UI).
create or replace function public.enforce_vanderbilt_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is null or lower(new.email) !~ '^[^@\s]+@vanderbilt\.edu$' then
    raise exception 'Only @vanderbilt.edu email addresses can sign up.';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_vanderbilt_email on auth.users;
create trigger enforce_vanderbilt_email
  before insert or update of email on auth.users
  for each row execute function public.enforce_vanderbilt_email();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email) values (new.id, lower(new.email))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helpers used by RLS policies ------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.users where id = auth.uid() and role = 'admin');
$$;

-- True only when the current user has confirmed their email address.
create or replace function public.is_verified()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1 from auth.users
    where id = auth.uid() and email_confirmed_at is not null
  );
$$;

-- ---------------------------------------------------------------------
-- TAS / COURSES
-- ---------------------------------------------------------------------
create table if not exists public.tas (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (char_length(name) between 2 and 100),
  department    text not null check (char_length(department) between 2 and 100),
  status        text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  submitted_by  uuid references public.users (id) on delete set null,
  created_at    timestamptz not null default now()
);
create index if not exists tas_status_idx on public.tas (status);

create table if not exists public.courses (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique check (code ~ '^[A-Z]{2,5} [0-9]{4}[A-Z]?$'),
  name        text not null,
  department  text not null,
  created_at  timestamptz not null default now()
);

create table if not exists public.ta_courses (
  ta_id      uuid not null references public.tas (id) on delete cascade,
  course_id  uuid not null references public.courses (id) on delete cascade,
  primary key (ta_id, course_id)
);
create index if not exists ta_courses_course_idx on public.ta_courses (course_id);

-- ---------------------------------------------------------------------
-- REVIEWS
-- ---------------------------------------------------------------------
create table if not exists public.reviews (
  id                uuid primary key default gen_random_uuid(),
  ta_id             uuid not null references public.tas (id) on delete cascade,
  course_id         uuid not null references public.courses (id) on delete cascade,
  user_id           uuid not null references public.users (id) on delete cascade,
  semester          text not null check (semester ~ '^(Spring|Summer|Fall) [0-9]{4}$'),
  clarity           smallint not null check (clarity between 1 and 5),
  helpfulness       smallint not null check (helpfulness between 1 and 5),
  grading_fairness  smallint not null check (grading_fairness between 1 and 5),
  approachability   smallint not null check (approachability between 1 and 5),
  would_take_again  boolean not null,
  comment           text check (comment is null or char_length(comment) <= 500),
  created_at        timestamptz not null default now(),
  -- One review per student per TA per course
  constraint one_review_per_student_ta_course unique (user_id, ta_id, course_id)
);
create index if not exists reviews_ta_idx on public.reviews (ta_id, created_at desc);
create index if not exists reviews_user_created_idx on public.reviews (user_id, created_at desc);

-- Rate limit: max 5 reviews per user per rolling 24 hours.
create or replace function public.enforce_review_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.reviews
      where user_id = new.user_id
        and created_at > now() - interval '24 hours') >= 5 then
    raise exception 'Rate limit: you can post at most 5 reviews per day.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists review_rate_limit on public.reviews;
create trigger review_rate_limit
  before insert on public.reviews
  for each row execute function public.enforce_review_rate_limit();

-- The review's course must be one the TA is linked to, and the TA must be approved.
create or replace function public.enforce_review_ta_course()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.tas where id = new.ta_id and status = 'approved') then
    raise exception 'This TA is not available for reviews.';
  end if;
  if not exists (select 1 from public.ta_courses where ta_id = new.ta_id and course_id = new.course_id) then
    raise exception 'This TA is not listed for that course.';
  end if;
  return new;
end;
$$;

drop trigger if exists review_ta_course on public.reviews;
create trigger review_ta_course
  before insert on public.reviews
  for each row execute function public.enforce_review_ta_course();

-- ---------------------------------------------------------------------
-- REPORTS
-- ---------------------------------------------------------------------
create table if not exists public.reports (
  id           uuid primary key default gen_random_uuid(),
  review_id    uuid not null references public.reviews (id) on delete cascade,
  reporter_id  uuid not null references public.users (id) on delete cascade,
  reason       text not null check (reason in ('personal_attack', 'inappropriate', 'spam', 'other')),
  details      text check (details is null or char_length(details) <= 300),
  status       text not null default 'open' check (status in ('open', 'dismissed', 'resolved')),
  created_at   timestamptz not null default now(),
  constraint one_report_per_user_review unique (review_id, reporter_id)
);
create index if not exists reports_status_idx on public.reports (status, created_at desc);

-- ---------------------------------------------------------------------
-- REVIEW VOTES (Helpful / Not helpful)
-- ---------------------------------------------------------------------
create table if not exists public.review_votes (
  review_id   uuid not null references public.reviews (id) on delete cascade,
  user_id     uuid not null references public.users (id) on delete cascade,
  helpful     boolean not null,
  created_at  timestamptz not null default now(),
  primary key (review_id, user_id)
);

-- =====================================================================
-- PUBLIC, ANONYMOUS VIEWS
-- The reviews table holds user_id, so clients can never read it directly.
-- These views run with the view owner's rights and never expose user_id.
-- =====================================================================

-- Per-TA aggregates. Averages are NULL until a TA has at least 3 reviews.
create or replace view public.ta_summaries as
with stats as (
  select
    r.ta_id,
    count(*)::int                                       as review_count,
    avg((r.clarity + r.helpfulness + r.grading_fairness + r.approachability) / 4.0) as raw_overall,
    avg(r.clarity)                                      as raw_clarity,
    avg(r.helpfulness)                                  as raw_helpfulness,
    avg(r.grading_fairness)                             as raw_grading,
    avg(r.approachability)                              as raw_approachability,
    avg(case when r.would_take_again then 1.0 else 0.0 end) * 100 as raw_take_again,
    max(r.created_at)                                   as last_reviewed_at
  from public.reviews r
  group by r.ta_id
),
course_list as (
  select
    tc.ta_id,
    array_agg(c.code order by c.code)           as course_codes,
    string_agg(c.code, ' ' order by c.code)     as course_codes_text,
    array_agg(c.id order by c.code)             as course_ids
  from public.ta_courses tc
  join public.courses c on c.id = tc.course_id
  group by tc.ta_id
)
select
  t.id,
  t.name,
  t.department,
  t.created_at,
  coalesce(cl.course_codes, '{}')                       as course_codes,
  coalesce(cl.course_codes_text, '')                    as course_codes_text,
  coalesce(cl.course_ids, '{}')                         as course_ids,
  coalesce(s.review_count, 0)                           as review_count,
  case when s.review_count >= 3 then round(s.raw_overall, 2) end         as avg_overall,
  case when s.review_count >= 3 then round(s.raw_clarity, 2) end         as avg_clarity,
  case when s.review_count >= 3 then round(s.raw_helpfulness, 2) end     as avg_helpfulness,
  case when s.review_count >= 3 then round(s.raw_grading, 2) end         as avg_grading_fairness,
  case when s.review_count >= 3 then round(s.raw_approachability, 2) end as avg_approachability,
  case when s.review_count >= 3 then round(s.raw_take_again, 0) end      as would_take_again_pct,
  s.last_reviewed_at
from public.tas t
left join stats s        on s.ta_id = t.id
left join course_list cl on cl.ta_id = t.id
where t.status = 'approved';

-- Reviews without the author. Includes vote tallies.
create or replace view public.public_reviews as
select
  r.id,
  r.ta_id,
  r.course_id,
  c.code   as course_code,
  r.semester,
  r.clarity,
  r.helpfulness,
  r.grading_fairness,
  r.approachability,
  round((r.clarity + r.helpfulness + r.grading_fairness + r.approachability) / 4.0, 2) as overall,
  r.would_take_again,
  r.comment,
  r.created_at,
  coalesce(v.helpful_count, 0)     as helpful_count,
  coalesce(v.not_helpful_count, 0) as not_helpful_count
from public.reviews r
join public.tas t      on t.id = r.ta_id and t.status = 'approved'
join public.courses c  on c.id = r.course_id
left join (
  select review_id,
         count(*) filter (where helpful)::int     as helpful_count,
         count(*) filter (where not helpful)::int as not_helpful_count
  from public.review_votes
  group by review_id
) v on v.review_id = r.id;

-- Recently reviewed TAs (home page).
create or replace view public.recent_reviews as
select pr.id, pr.ta_id, t.name as ta_name, t.department, pr.course_code,
       pr.overall, pr.comment, pr.created_at
from public.public_reviews pr
join public.tas t on t.id = pr.ta_id;

grant select on public.ta_summaries, public.public_reviews, public.recent_reviews to anon, authenticated;

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
alter table public.users        enable row level security;
alter table public.tas          enable row level security;
alter table public.courses      enable row level security;
alter table public.ta_courses   enable row level security;
alter table public.reviews      enable row level security;
alter table public.reports      enable row level security;
alter table public.review_votes enable row level security;

-- users: you can see your own row; admins see all. Nobody can change roles from the client.
drop policy if exists users_select on public.users;
create policy users_select on public.users
  for select using (id = auth.uid() or public.is_admin());

-- tas: approved are public; submitters see their own pending; admins see all.
drop policy if exists tas_select on public.tas;
create policy tas_select on public.tas
  for select using (status = 'approved' or submitted_by = auth.uid() or public.is_admin());

drop policy if exists tas_admin_update on public.tas;
create policy tas_admin_update on public.tas
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists tas_admin_delete on public.tas;
create policy tas_admin_delete on public.tas
  for delete using (public.is_admin());
-- (inserts go through the submit_ta() function below)

-- courses / ta_courses: readable by everyone, written by admins (or submit_ta()).
drop policy if exists courses_select on public.courses;
create policy courses_select on public.courses for select using (true);
drop policy if exists courses_admin_all on public.courses;
create policy courses_admin_all on public.courses
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists ta_courses_select on public.ta_courses;
create policy ta_courses_select on public.ta_courses for select using (true);
drop policy if exists ta_courses_admin_all on public.ta_courses;
create policy ta_courses_admin_all on public.ta_courses
  for all using (public.is_admin()) with check (public.is_admin());

-- reviews: NO public select (anonymity). Authors may see their own rows so the
-- app can tell them they've already reviewed a TA/course. Verified users insert
-- as themselves. Admins delete.
drop policy if exists reviews_select_own on public.reviews;
create policy reviews_select_own on public.reviews
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists reviews_insert on public.reviews;
create policy reviews_insert on public.reviews
  for insert with check (user_id = auth.uid() and public.is_verified());

drop policy if exists reviews_admin_delete on public.reviews;
create policy reviews_admin_delete on public.reviews
  for delete using (public.is_admin());

-- reports: verified users file reports as themselves; only admins read/update.
drop policy if exists reports_insert on public.reports;
create policy reports_insert on public.reports
  for insert with check (reporter_id = auth.uid() and public.is_verified());

drop policy if exists reports_admin_select on public.reports;
create policy reports_admin_select on public.reports
  for select using (public.is_admin());

drop policy if exists reports_admin_update on public.reports;
create policy reports_admin_update on public.reports
  for update using (public.is_admin()) with check (public.is_admin());

-- review_votes: users manage only their own votes.
drop policy if exists votes_select_own on public.review_votes;
create policy votes_select_own on public.review_votes
  for select using (user_id = auth.uid());

drop policy if exists votes_insert_own on public.review_votes;
create policy votes_insert_own on public.review_votes
  for insert with check (
    user_id = auth.uid() and public.is_verified()
    -- no voting on your own review
    and not exists (select 1 from public.reviews r where r.id = review_id and r.user_id = auth.uid())
  );

drop policy if exists votes_update_own on public.review_votes;
create policy votes_update_own on public.review_votes
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists votes_delete_own on public.review_votes;
create policy votes_delete_own on public.review_votes
  for delete using (user_id = auth.uid());

-- Column-level hardening: clients can never touch roles or status fields they don't own.
revoke update on public.users from anon, authenticated;

-- =====================================================================
-- RPC: submit a new TA for admin approval
-- =====================================================================
create or replace function public.submit_ta(
  p_name text,
  p_department text,
  p_course_code text,
  p_course_name text
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ta_id uuid;
  v_course_id uuid;
  v_code text := upper(regexp_replace(trim(p_course_code), '\s+', ' ', 'g'));
  v_recent int;
begin
  if auth.uid() is null or not public.is_verified() then
    raise exception 'You must be signed in with a verified email to submit a TA.';
  end if;

  select count(*) into v_recent from public.tas
   where submitted_by = auth.uid() and created_at > now() - interval '24 hours';
  if v_recent >= 5 then
    raise exception 'Rate limit: you can submit at most 5 TAs per day.';
  end if;

  if v_code !~ '^[A-Z]{2,5} [0-9]{4}[A-Z]?$' then
    raise exception 'Course code must look like "CS 2201".';
  end if;

  select id into v_course_id from public.courses where code = v_code;
  if v_course_id is null then
    insert into public.courses (code, name, department)
    values (v_code, coalesce(nullif(trim(p_course_name), ''), v_code), trim(p_department))
    returning id into v_course_id;
  end if;

  insert into public.tas (name, department, status, submitted_by)
  values (trim(p_name), trim(p_department), 'pending', auth.uid())
  returning id into v_ta_id;

  insert into public.ta_courses (ta_id, course_id) values (v_ta_id, v_course_id);
  return v_ta_id;
end;
$$;

revoke all on function public.submit_ta(text, text, text, text) from public, anon;
grant execute on function public.submit_ta(text, text, text, text) to authenticated;
