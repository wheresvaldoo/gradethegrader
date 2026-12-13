import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import SearchBar from '@/components/SearchBar';
import TACard, { TAList } from '@/components/TACard';
import GuidelinesBanner from '@/components/GuidelinesBanner';
import GradeMark from '@/components/GradeMark';
import GradeScale from '@/components/GradeScale';
import Slash from '@/components/Slash';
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
    <div className="space-y-16">
      <section className="grid border border-navy-900/20 lg:grid-cols-[1fr_340px] dark:border-navy-600/70">
        <div className="relative px-5 py-8 sm:px-8 sm:py-10">
          <h1 className="relative font-display text-[44px] font-bold uppercase leading-[0.92] tracking-[-0.01em] text-navy-900 sm:text-[76px] dark:text-paper">
            Your TA grades you all semester.
            <span className="mt-2 block"><span className="box-decoration-clone bg-gold-400 px-1 text-navy-950 dark:bg-transparent dark:px-0 dark:text-gold-400">Here’s how they did.</span></span>
          </h1>
          <p className="relative mt-6 max-w-[52ch] text-lg leading-relaxed text-navy-700 dark:text-navy-100">
            You usually don’t get to pick your TA at Vanderbilt, but you can know what to expect. Look yours up and see what
            students before you said about their explanations, office hours, and grading.
          </p>
          <div className="relative mt-8 max-w-xl">
            <SearchBar size="lg" />
          </div>
          <p className="relative mt-3 text-sm text-navy-600 dark:text-navy-200">
            Try{' '}
            {['CS 2201', 'MATH 2410', 'Chemistry', 'Economics'].map((s, i, arr) => (
              <span key={s}>
                <Link href={`/search?q=${encodeURIComponent(s)}`} className="link font-semibold text-navy-900 dark:text-paper">
                  {s}
                </Link>
                {i < arr.length - 1 ? ', ' : ''}
              </span>
            ))}
          </p>
        </div>

        <aside className="flex flex-col border-t border-navy-900/20 bg-white p-5 lg:border-l lg:border-t-0 dark:border-navy-600/70 dark:bg-navy-950">
          <h2 className="font-serif text-lg font-bold uppercase tracking-[0.04em] text-navy-900 dark:text-gold-400">How the grades work</h2>
          <p className="mb-2 mt-1 text-sm text-navy-600 dark:text-navy-200">Students rate 1 to 5 stars. The average becomes a letter.</p>
          <GradeScale compact />
          <Link href="/about#grading" className="link mt-3 inline-block text-sm font-semibold text-navy-800 dark:text-paper">
            Pluses, minuses and the full scale
          </Link>
          {/* The one diagonal */}
          <svg className="mt-4 hidden min-h-[96px] w-full flex-1 text-gold-500 lg:block dark:text-gold-400" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <line x1="0" y1="100" x2="100" y2="0" stroke="currentColor" strokeWidth="0.8" pathLength={1} className="slash-draw" style={{ ['--len' as string]: '1' }} />
          </svg>
        </aside>
      </section>

      <GuidelinesBanner />

      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="section-title">Honor roll</h2>
            <p className="mt-1.5 text-sm text-navy-600 dark:text-navy-200">Highest-graded TAs with at least 3 reviews.</p>
          </div>
          <Link href="/search?sort=rating" className="link shrink-0 text-sm font-semibold text-navy-800 dark:text-paper">
            Full roster
          </Link>
        </div>
        {topTAs.length ? (
          <TAList>
            {topTAs.map((ta, i) => (
              <TACard key={ta.id} ta={ta} index={i} />
            ))}
          </TAList>
        ) : (
          <EmptyState text="Nobody has 3 reviews yet. Yours could be the one that counts." />
        )}
      </section>

      <section>
        <h2 className="section-title mb-4">Just graded</h2>
        {recentReviews.length ? (
          <ul className="grid gap-px border border-navy-900/20 bg-navy-900/20 sm:grid-cols-2 dark:border-navy-600/70 dark:bg-navy-600/70">
            {recentReviews.map((r) => (
              <li key={r.id} className="bg-white dark:bg-navy-900">
                <Link href={`/ta/${r.ta_id}`} className="group flex h-full gap-4 p-4 transition-colors hover:bg-gold-50 dark:hover:bg-navy-800">
                  <span className="flex w-[52px] shrink-0 justify-center pt-0.5">
                    <GradeMark avg={r.overall} size="sm" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-serif text-[17px] font-bold uppercase tracking-[0.02em] text-navy-900 group-hover:text-navy-700 dark:text-paper dark:group-hover:text-gold-400">
                      {r.ta_name}
                      <span className="ml-2 font-mono text-[13px] font-semibold tracking-wide text-navy-500 dark:text-navy-300">{r.course_code}</span>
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

      <section className="flex flex-col gap-4 border border-gold-500 bg-gold-400 p-6 text-navy-950 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold uppercase leading-none">Had a TA this semester?</h2>
          <p className="mt-2 text-sm">
            Two minutes of your time saves the next class some guesswork. Not on the roster?{' '}
            <Link href="/ta/new" className="font-semibold underline underline-offset-2">Add them</Link>.
          </p>
        </div>
        <Link href="/review/new" className="btn shrink-0 bg-navy-950 text-paper hover:bg-navy-800">
          Write a review <Slash className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p className="module py-8 text-center text-sm text-navy-500 dark:text-navy-200">{text}</p>;
}
