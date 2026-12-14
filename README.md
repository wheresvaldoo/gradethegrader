# GradeTheGrader

Know what you're getting into. Anonymous reviews of Vanderbilt teaching assistants, so students know what to expect from the TA they're assigned, not a way to switch sections. Next.js 14 (App Router) + Supabase + Tailwind.

Students don't sign up or log in. When someone posts, their browser gets an invisible guest session (Supabase anonymous sign-in). Only moderators have real accounts.

## Setup

### 1. Create a Supabase project
At [supabase.com](https://supabase.com), create a project.

### 2. Create the schema and seed data
In the Supabase dashboard, open **SQL Editor** and run these files in order:
1. `supabase/migrations/0001_schema.sql` (tables, triggers, RLS, views)
2. `supabase/migrations/0002_guest_posting.sql` (lets guests post without an account)
3. `supabase/seed.sql` (10 fake TAs, 10 courses, 6 fake students, 22 reviews, votes, 1 report)

If you use the Supabase CLI instead, run `supabase db push`, then run `seed.sql`.

### 3. Configure Auth
In **Authentication → Sign In / Providers**:
- Turn **Allow anonymous sign-ins** ON. This is what lets students post without an account. Without it, posting shows "Posting is unavailable right now."
- Leave **Confirm email** ON for moderator accounts.
- Recommended once the site is public: the "are you human" check. See step 4b.

In **Authentication → URL Configuration**:
- **Site URL**: `http://localhost:3000` (your production URL later)
- **Redirect URLs**: add `http://localhost:3000/auth/callback` (and the production equivalent)

Supabase's built-in email sender has a low hourly limit. For real use, add SMTP under **Project Settings → Auth → SMTP**.

### 4. Environment variables
```bash
cp .env.example .env.local
```
Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from **Project Settings → API**.

### 4b. "Are you human" check (Cloudflare Turnstile)
Every new guest session has to pass Cloudflare Turnstile. Most visitors never see it. It only shows a checkbox when something looks off: lots of requests from one connection, someone clearing cookies to post again, or a script. Supabase verifies the token with Cloudflare on its own servers, so skipping the website doesn't skip the check. It covers the moderator log in too.

Do these in order. Turning on step 3 before the site has the key would block all posting.
1. In the Cloudflare dashboard → **Turnstile** → **Add widget** (free). Widget mode **Managed**. Hostnames: your production domain (e.g. `gradethegrader.vercel.app`) and `localhost`.
2. Copy the **Site key** (public) into `NEXT_PUBLIC_TURNSTILE_SITE_KEY`: in `.env.local`, and in Vercel → Project → Settings → Environment Variables. Then redeploy.
3. In Supabase → **Authentication → Attack Protection** → turn on **Enable CAPTCHA protection**, provider **Turnstile by Cloudflare**, and paste the **Secret key**. The secret key only goes into Supabase, never into this repo or Vercel.

With no site key set, the check is skipped and the site works as before. For local testing without a real widget, Cloudflare's test site key `1x00000000000000000000AA` always passes and `3x00000000000000000000FF` always shows the checkbox. Pair them with test secret `1x0000000000000000000000000000000AA` in a test Supabase project, not production.

### 5. Run
```bash
npm install
```
```bash
npm run dev
```

### 6. Make yourself an admin
Create your account in **Authentication → Users → Add user** (with Auto Confirm), using your @vanderbilt.edu address. Then run this in the SQL editor:
```sql
update public.users set role = 'admin' where email = 'you@vanderbilt.edu';
```
Log in at `/login` (it isn't linked from the menu; bookmark it). An **Admin** link appears in the navbar.

## Letter grades

Students rate TAs with 1–5 stars. The site shows each average as a letter grade, using the scale in `lib/grades.ts`:
5★ = A, 4★ = B, 3★ = C, 2★ = D, 1★ = F, with pluses and minuses for the averages in between (for example, 4.40–4.69 is an A−).
The scale appears on the home page, on every TA profile ("What do these letter grades mean?") and on the About page.

## How the rules are enforced

| Rule | Where |
|---|---|
| No account needed | The browser starts a Supabase anonymous (guest) session before posting (`lib/supabase/guest.ts`). `is_verified()` accepts guest sessions and confirmed email accounts |
| Moderator accounts are @vanderbilt.edu only | Trigger on `auth.users` rejects other domains for email accounts (guests are skipped) |
| One review per TA per course | `unique (user_id, ta_id, course_id)` constraint, per guest session (per browser) |
| Bot filter | Hidden "website" field on the review form; Supabase limits guest sign-ins per IP (30/hour by default) |
| Anonymous reviews | Clients can't `select` from `reviews` (except their own rows). Pages read `public_reviews` / `ta_summaries`, views that never include `user_id` |
| Average only shown at 3+ reviews | `ta_summaries` returns NULL averages below 3. The UI shows "Not enough reviews yet" |
| Max 5 reviews per day | `review_rate_limit` trigger (rolling 24 hours), per guest session. `submit_ta()` has the same limit |
| Profanity / personal-attack filter | `lib/moderation.ts`, run live in the form and again in the server action |
| Admin-only moderation | `role = 'admin'` checked by `is_admin()` in RLS, and again in admin server actions |
| New TAs need approval | `submit_ta()` inserts with `status = 'pending'`. Only approved TAs appear in the views |
| No voting on your own review | RLS insert policy on `review_votes` |

Without accounts, limits apply per browser: someone who clears cookies or switches browsers gets a new guest session and can post again (Rate My Professors has the same gap). The "are you human" check (step 4b) makes that slow for a person and stops scripts. Reports and the admin page are the backstop.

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
  login, reset-password, auth/callback   (moderator accounts only; /signup redirects to the review form)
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
