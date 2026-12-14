-- =====================================================================
-- GradeTheGrader: post without an account
--
-- Students no longer sign up or log in. When someone posts a review, votes,
-- reports or submits a TA, their browser gets an invisible guest session
-- from Supabase's anonymous sign-in (no email, no password). Every existing
-- rule keeps working per guest: one review per TA per course, 5 reviews a
-- day, no voting on your own review, one report per review.
--
-- Real email accounts are now only for moderators (admins); the
-- @vanderbilt.edu rule still applies to them.
--
-- Before running: Supabase dashboard > Authentication > Sign In / Providers
-- > turn on "Allow anonymous sign-ins".
-- Run this whole file once in the SQL editor. It is safe to run again.
-- =====================================================================

-- Guests have no email.
alter table public.users alter column email drop not null;

-- Keep the Vanderbilt-only rule for email accounts, skip it for guests.
create or replace function public.enforce_vanderbilt_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(new.is_anonymous, false) then
    return new;
  end if;
  if new.email is null or lower(new.email) !~ '^[^@\s]+@vanderbilt\.edu$' then
    raise exception 'Only @vanderbilt.edu email addresses can sign up.';
  end if;
  return new;
end;
$$;

-- Profile rows for guests carry no email.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email) values (new.id, nullif(lower(new.email), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

-- "Allowed to post": a guest session, or an email account that was confirmed.
create or replace function public.is_verified()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1 from auth.users
    where id = auth.uid()
      and (coalesce(is_anonymous, false) or email_confirmed_at is not null)
  );
$$;

-- Same TA submission rules, with a message that no longer mentions email.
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
    raise exception 'Your session expired. Refresh the page and try again.';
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
