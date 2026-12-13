import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import SearchBar from '@/components/SearchBar';
import TACard, { TAList } from '@/components/TACard';
import GuidelinesBanner from '@/components/GuidelinesBanner';
import GradeMark from '@/components/GradeMark';
import GradeScale from '@/components/GradeScale';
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
    <div className="space-y-14">
      <section className="grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="py-2">
          <h1 className="max-w-[16ch] font-display text-[38px] leading-[1.02] text-navy-900 sm:text-[54px] dark:text-paper">
            Your TA grades you all semester. Here’s how they did.
          </h1>
          <p className="mt-6 max-w-[54ch] text-lg leading-relaxed text-navy-700 dark:text-navy-100">
            You usually don’t get to pick your TA at Vanderbilt, but you can know what to expect. Look yours up and see what
            students before you said about their explanations, office hours, and grading.
          </p>
          <div className="mt-8 max-w-xl">
            <SearchBar size="lg" />
          </div>
          <p className="mt-3 text-sm text-navy-600 dark:text-navy-200">
            Try{' '}
            {['CS 2201', 'MATH 2410', 'Chemistry', 'Economics'].map((s, i, arr) => (
              <span key={s}>
                <Link href={`/search?q=${encodeURIComponent(s)}`} className="link font-semibold text-navy-800 dark:text-paper">
                  {s}
                </Link>
                {i < arr.length - 1 ? ', ' : ''}
              </span>
            ))}
          </p>
        </div>

        <aside className="felt flex flex-col p-5">
          <h2 className="font-serif text-lg font-bold uppercase tracking-[0.06em] text-gold-300">How the grades work</h2>
          <p className="mb-3 mt-1 text-sm text-navy-100">Students rate 1 to 5 stars. The average becomes a letter.</p>
          <GradeScale compact felt />
          <Link href="/about#grading" className="mt-4 text-sm font-semibold text-paper underline decoration-gold-400 underline-offset-4 hover:text-gold-300">
            Pluses, minuses and the full scale
          </Link>
        </aside>
      </section>

      <GuidelinesBanner />

      <section>
        <div className="mb-3 flex items-end justify-between gap-4">
          <div>
            <h2 className="section-title">Honor roll</h2>
            <p className="text-sm text-navy-600 dark:text-navy-200">Highest-graded TAs with at least 3 reviews.</p>
          </div>
          <Link href="/search?sort=rating" className="link shrink-0 text-sm font-semibold text-navy-700 dark:text-navy-100">
            Full roster
          </Link>
        </div>
        {topTAs.length ? (
          <TAList>
            {topTAs.map((ta) => (
              <TACard key={ta.id} ta={ta} />
            ))}
          </TAList>
        ) : (
          <EmptyState text="Nobody has 3 reviews yet. Yours could be the one that counts." />
        )}
      </section>

      <section>
        <h2 className="section-title mb-3">Just graded</h2>
        {recentReviews.length ? (
          <ul className="grid gap-x-8 border-t-[3px] border-navy-800 sm:grid-cols-2 dark:border-gold-400">
            {recentReviews.map((r) => (
              <li key={r.id} className="border-b border-navy-900/10 dark:border-paper/10">
                <Link href={`/ta/${r.ta_id}`} className="group flex gap-3 py-4">
                  <span className="flex w-[60px] shrink-0 justify-center pt-0.5"><GradeMark avg={r.overall} size="sm" /></span>
                  <div className="min-w-0">
                    <div className="font-semibold text-navy-900 group-hover:underline group-hover:decoration-gold-500 group-hover:underline-offset-4 dark:text-paper">
                      {r.ta_name}
                      <span className="ml-2 font-mono text-[13px] font-semibold tracking-wide text-navy-500 dark:text-navy-200">{r.course_code}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[15px] leading-snug text-navy-700 dark:text-navy-100">
                      {r.comment ? `“${r.comment}”` : <span className="text-navy-400">Ratings only, no comment.</span>}
                    </p>
                    <p className="mt-1.5 text-[13px] text-navy-500 dark:text-navy-300">{timeAgo(r.created_at)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState text="No reviews yet." />
        )}
      </section>

      <section className="flex flex-col gap-4 border border-navy-900/15 bg-white p-5 sm:flex-row sm:items-center sm:justify-between dark:border-paper/10 dark:bg-navy-900">
        <div>
          <h2 className="font-serif text-xl font-bold uppercase tracking-[0.04em] text-navy-900 dark:text-paper">Had a TA this semester?</h2>
          <p className="mt-1 text-sm text-navy-600 dark:text-navy-200">
            Two minutes of your time saves the next class some guesswork. Not on the roster?{' '}
            <Link href="/ta/new" className="link">Add them</Link>.
          </p>
        </div>
        <Link href="/review/new" className="btn-gold shrink-0">Write a review</Link>
      </section>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p className="border-t-[3px] border-navy-800 py-8 text-center text-sm text-navy-500 dark:border-gold-400 dark:text-navy-200">{text}</p>;
}
