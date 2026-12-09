# GradeTheGrader

Know what you're getting into. Anonymous reviews of Vanderbilt teaching assistants, so students know what to expect from the TA they're assigned, not a way to switch sections. Next.js 14 (App Router) + Supabase + Tailwind.

## Setup

### 1. Create a Supabase project
At [supabase.com](https://supabase.com), create a project.

### 2. Create the schema and seed data
In the Supabase dashboard, open **SQL Editor** and run these two files in order:
1. `supabase/migrations/0001_schema.sql` (tables, triggers, RLS, views)
2. `supabase/seed.sql` (10 fake TAs, 10 courses, 6 fake students, 22 reviews, votes, 1 report)

If you use the Supabase CLI instead, run `supabase db push`, then run `seed.sql`.

### 3. Configure Auth
In **Authentication → Providers → Email**:
- Turn **Confirm email** ON. Users then can't log in until they click the verification link. The database also blocks posting from unverified accounts.

In **Authentication → URL Configuration**:
- **Site URL**: `http://localhost:3000` (your production URL later)
- **Redirect URLs**: add `http://localhost:3000/auth/callback` (and the production equivalent)

Supabase's built-in email sender has a low hourly limit. For real use, add SMTP under **Project Settings → Auth → SMTP**.

### 4. Environment variables
```bash
cp .env.example .env.local
```
Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from **Project Settings → API**.

### 5. Run
```bash
npm install
```
```bash
npm run dev
```

### 6. Make yourself an admin
Sign up with your @vanderbilt.edu address and verify it. Then run this in the SQL editor:
```sql
update public.users set role = 'admin' where email = 'you@vanderbilt.edu';
```
An **Admin** link appears in the navbar.

## Letter grades

Students rate TAs with 1–5 stars. The site shows each average as a letter grade, using the scale in `lib/grades.ts`:
5★ = A, 4★ = B, 3★ = C, 2★ = D, 1★ = F, with pluses and minuses for the averages in between (for example, 4.40–4.69 is an A−).
The scale appears on the home page, on every TA profile ("What do these letter grades mean?") and on the About page.

## How the rules are enforced

| Rule | Where |
|---|---|
| @vanderbilt.edu only | Signup form, plus a trigger on `auth.users` that rejects other domains |
| Verified email before posting | Supabase "Confirm email" setting, plus the `is_verified()` check in RLS insert policies |
| One review per student per TA per course | `unique (user_id, ta_id, course_id)` constraint |
| Anonymous reviews | Clients can't `select` from `reviews` (except their own rows). Pages read `public_reviews` / `ta_summaries`, views that never include `user_id` |
| Average only shown at 3+ reviews | `ta_summaries` returns NULL averages below 3. The UI shows "Not enough reviews yet" |
| Max 5 reviews per day | `review_rate_limit` trigger (rolling 24 hours). `submit_ta()` has the same limit |
| Profanity / personal-attack filter | `lib/moderation.ts`, run live in the form and again in the server action |
| Admin-only moderation | `role = 'admin'` checked by `is_admin()` in RLS, and again in admin server actions |
| New TAs need approval | `submit_ta()` inserts with `status = 'pending'`. Only approved TAs appear in the views |
| No voting on your own review | RLS insert policy on `review_votes` |

The profanity filter is a basic word-list and pattern filter. It will miss creative abuse and sometimes flag harmless phrases (e.g. "no question is stupid"). Reports and admin review are the backstop.

## Project layout
```
app/
  page.tsx                 Home (search, Top Rated, Recently Reviewed)
  search/                  Search results with department/course filters and sorting
  ta/[id]/                 TA profile, category bars, reviews (sort + course filter)
  ta/new/                  Submit a TA (goes to the approval queue)
  review/new/              Add Review form
  admin/                   Reports, pending TAs, delete reviews
  login, signup, reset-password, auth/callback
  about, guidelines, privacy, terms
  actions.ts               All server actions (reviews, votes, reports, admin)
components/                Stars, StarInput, CategoryBars, TACard, ReviewCard, ...
lib/                       Supabase clients, moderation filter, constants, types
supabase/                  Schema migration + seed
```

## Seed data notes
- 8 approved TAs and 2 pending ones (Lucas Ferreira, Grace Thornton), so the admin queue isn't empty.
- Sofia Lindqvist (2 reviews), Daniel Kim (1) and Amara Mensah (0) show "Not enough reviews yet".
- The fake student accounts (`seed.student1-6@vanderbilt.edu`) have random passwords and can't log in.
- `seed.sql` can be re-run. It deletes its own rows first.

The Privacy Policy and Terms pages are templates. Have them reviewed before a public launch.
