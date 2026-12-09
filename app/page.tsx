import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import SearchBar from '@/components/SearchBar';
import TACard from '@/components/TACard';
import GuidelinesBanner from '@/components/GuidelinesBanner';
import Stars from '@/components/Stars';
import { timeAgo } from '@/lib/format';
import type { RecentReview, TASummary } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const supabase = createClient();
  const [{ data: top }, { data: recent }] = await Promise.all([
    supabase
      .from('ta_summaries')
      .select('*')
      .not('avg_overall', 'is', null)
      .order('avg_overall', { ascending: false })
      .order('review_count', { ascending: false })
      .limit(6),
    supabase.from('recent_reviews').select('*').order('created_at', { ascending: false }).limit(6),
  ]);

  const topTAs = (top ?? []) as TASummary[];
  const recentReviews = (recent ?? []) as RecentReview[];

  return (
    <div className="space-y-12">
      <section className="relative -mx-4 -mt-6 overflow-hidden bg-navy-800 px-4 pb-14 pt-12 text-center text-white sm:-mt-10 sm:rounded-b-3xl sm:pt-16 dark:bg-navy-900">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold-400/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-gold-400/10 blur-2xl" />
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">For Vanderbilt students</p>
        <h1 className="mx-auto max-w-2xl text-3xl font-extrabold leading-tight sm:text-5xl">
          Know what you’re <span className="text-gold-400">getting into</span>.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-navy-100">
          You don’t usually get to pick your TA, but you can know what to expect. Look up yours to see how other students rated their clarity, helpfulness, grading, and approachability.
        </p>
        <div className="mx-auto mt-8 max-w-2xl">
          <SearchBar size="lg" />
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm">
          {['CS 2201', 'MATH 2410', 'Chemistry', 'Economics'].map((s) => (
            <Link key={s} href={`/search?q=${encodeURIComponent(s)}`} className="rounded-full bg-white/10 px-3 py-1 text-navy-100 hover:bg-white/20">
              {s}
            </Link>
          ))}
        </div>
      </section>

      <GuidelinesBanner />

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-xl font-bold text-navy-900 dark:text-white">Top Rated TAs</h2>
          <Link href="/search?sort=rating" className="text-sm font-medium text-navy-600 hover:underline dark:text-gold-300">
            See all →
          </Link>
        </div>
        {topTAs.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {topTAs.map((ta) => (
              <TACard key={ta.id} ta={ta} />
            ))}
          </div>
        ) : (
          <EmptyState text="No TAs have 3+ reviews yet. Be the first to write one!" />
        )}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold text-navy-900 dark:text-white">Recently Reviewed</h2>
        {recentReviews.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recentReviews.map((r) => (
              <Link
                key={r.id}
                href={`/ta/${r.ta_id}`}
                className="card flex flex-col gap-2 p-4 transition hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-navy-900 dark:text-white">{r.ta_name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {r.course_code} · {r.department}
                    </div>
                  </div>
                  <Stars value={r.overall} size={14} />
                </div>
                <p className="line-clamp-3 text-sm text-slate-600 dark:text-slate-300">
                  {r.comment ?? <span className="italic text-slate-400">No written comment.</span>}
                </p>
                <div className="mt-auto text-xs text-slate-400">{timeAgo(r.created_at)}</div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState text="No reviews yet." />
        )}
      </section>

      <section className="card flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:text-left">
        <div className="flex-1">
          <h2 className="text-lg font-bold text-navy-900 dark:text-white">Can’t find your TA?</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">Submit them and a moderator will add them to the site.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/ta/new" className="btn-ghost border border-slate-300 dark:border-navy-700">Add a TA</Link>
          <Link href="/review/new" className="btn-primary">Write a Review</Link>
        </div>
      </section>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <div className="card p-8 text-center text-sm text-slate-500 dark:text-slate-400">{text}</div>;
}
