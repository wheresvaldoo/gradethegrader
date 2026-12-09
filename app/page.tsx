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
      <section className="grid gap-10 lg:grid-cols-[1fr_300px] lg:items-start">
        <div>
          <p className="caption mb-4">For Vanderbilt students</p>
          <h1 className="max-w-xl text-4xl font-bold leading-[1.1] text-navy-900 sm:text-5xl dark:text-paper">
            Your TA grades you all semester. Here’s how{' '}
            <span className="relative whitespace-nowrap">
              they did
              <svg viewBox="0 0 200 12" className="absolute -bottom-2 left-0 h-3 w-full text-pen-500" preserveAspectRatio="none" aria-hidden>
                <path d="M2 8 C 50 3, 120 3, 198 7" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
              </svg>
            </span>
            .
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-navy-700 dark:text-navy-100">
            You usually don’t get to pick your TA, but you can know what to expect. Look yours up and see what students before
            you said about their explanations, office hours, and grading.
          </p>
          <div className="mt-8 max-w-xl">
            <SearchBar size="lg" />
          </div>
          <p className="mt-3 text-sm text-navy-600 dark:text-navy-200">
            Try{' '}
            {['CS 2201', 'MATH 2410', 'Chemistry', 'Economics'].map((s, i, arr) => (
              <span key={s}>
                <Link href={`/search?q=${encodeURIComponent(s)}`} className="link font-medium text-navy-800 dark:text-paper">
                  {s}
                </Link>
                {i < arr.length - 1 ? ', ' : ''}
              </span>
            ))}
          </p>
        </div>

        <aside className="sheet relative rotate-[0.6deg] p-5">
          <p className="caption mb-3 border-b border-navy-900/15 pb-2 dark:border-paper/10">How the grades work</p>
          <GradeScale compact />
          <Link href="/about#grading" className="link mt-3 inline-block text-xs text-navy-600 dark:text-navy-200">
            Full grading scale
          </Link>
        </aside>
      </section>

      <GuidelinesBanner />

      <section>
        <div className="mb-3 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-navy-900 dark:text-paper">Honor roll</h2>
            <p className="text-sm text-navy-600 dark:text-navy-200">Highest-graded TAs with at least 3 reviews.</p>
          </div>
          <Link href="/search?sort=rating" className="link shrink-0 text-sm font-medium text-navy-700 dark:text-navy-100">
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
        <h2 className="mb-3 font-serif text-2xl font-bold text-navy-900 dark:text-paper">Just graded</h2>
        {recentReviews.length ? (
          <ul className="grid gap-x-8 border-t-2 border-navy-900/80 sm:grid-cols-2 dark:border-paper/40">
            {recentReviews.map((r) => (
              <li key={r.id} className="border-b border-navy-900/10 dark:border-paper/10">
                <Link href={`/ta/${r.ta_id}`} className="group flex gap-3 py-4">
                  <GradeMark avg={r.overall} size="sm" className="mt-0.5" />
                  <div className="min-w-0">
                    <div className="font-semibold text-navy-900 group-hover:underline group-hover:decoration-pen-500 group-hover:underline-offset-4 dark:text-paper">
                      {r.ta_name}
                      <span className="ml-2 font-mono text-[11px] font-normal text-navy-500 dark:text-navy-200">{r.course_code}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 font-serif text-[15px] italic leading-snug text-navy-700 dark:text-navy-100">
                      {r.comment ? `“${r.comment}”` : <span className="not-italic text-navy-400">Ratings only, no comment.</span>}
                    </p>
                    <p className="caption mt-1.5 normal-case tracking-normal">{timeAgo(r.created_at)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState text="No reviews yet." />
        )}
      </section>

      <section className="flex flex-col gap-4 border-y border-navy-900/15 py-6 sm:flex-row sm:items-center sm:justify-between dark:border-paper/10">
        <div>
          <h2 className="font-serif text-xl font-bold text-navy-900 dark:text-paper">Had a TA this semester?</h2>
          <p className="text-sm text-navy-600 dark:text-navy-200">
            Two minutes of your time saves the next class some guesswork. Not on the roster?{' '}
            <Link href="/ta/new" className="link">Add them</Link>.
          </p>
        </div>
        <Link href="/review/new" className="btn-primary shrink-0">Write a review</Link>
      </section>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p className="border-t-2 border-navy-900/80 py-8 text-center text-sm text-navy-500 dark:border-paper/40 dark:text-navy-200">{text}</p>;
}
