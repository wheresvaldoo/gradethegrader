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
    <div className="space-y-16">
      <section className="grid gap-8 lg:grid-cols-[1fr_340px] lg:items-start lg:gap-8">
        {/* The site's own exam book: the instructions are printed on the cover, and you write your TA's name on the label. */}
        <div className="module overflow-hidden">
          <div className="bg-navy-700 px-4 pb-4 pt-7 sm:px-8 sm:pb-5 sm:pt-9 dark:bg-navy-800">
            <h1 className="font-serif text-[34px] font-bold leading-[1.08] tracking-[-0.015em] text-paper sm:text-[52px]">
              Your TA grades you all semester. Here’s how they did.
            </h1>
            <p className="mt-4 max-w-[54ch] text-[16px] leading-relaxed text-navy-100">
              You usually don’t get to pick your TA at Vanderbilt, but you can know what to expect. Look yours up and see what students before you
              said about their explanations, office hours, and grading.
            </p>
            <div className="mt-7 rounded-[2px] border border-navy-950/40 bg-cream px-4 py-4 shadow-[inset_0_0_0_3px_theme(colors.cream.DEFAULT),inset_0_0_0_4px_theme(colors.cream.line)] sm:px-6 sm:py-5 dark:border-navy-600 dark:bg-navy-950 dark:shadow-none">
              <div className="grid grid-cols-[56px_1fr] items-end gap-2 border-b border-navy-900/30 sm:grid-cols-[72px_1fr] sm:gap-3 dark:border-navy-500">
                <span className="caption pb-3">Name</span>
                <div className="min-w-0">
                  <SearchBar size="cover" />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5">
                <span className="caption mr-1 w-[48px] sm:w-[64px]">Try</span>
                {['CS 2201', 'MATH 2410', 'Chemistry', 'Economics'].map((t) => (
                  <Link key={t} href={`/search?q=${encodeURIComponent(t)}`} className="chip hover:border-gold-500 hover:bg-gold-100 dark:hover:border-gold-400 dark:hover:bg-navy-800">
                    {t}
                  </Link>
                ))}
              </div>
            </div>
            <p className="mt-3 flex justify-between gap-4 whitespace-nowrap px-1 font-serif text-[13px] font-semibold uppercase tracking-[0.18em] text-navy-100 sm:mt-4">
              <span>Examination book</span>
              <span className="hidden sm:inline">Anonymous reviews</span>
            </p>
          </div>
        </div>

        <aside className="card p-5">
          <h2 className="font-serif text-[22px] font-bold leading-tight text-navy-900 dark:text-paper">How the grades work</h2>
          <p className="mb-2 mt-1 text-sm text-navy-600 dark:text-navy-200">Students rate 1 to 5 stars. The average becomes a letter.</p>
          <GradeScale compact />
          <Link href="/about#grading" className="link mt-3 inline-block text-sm font-semibold text-navy-800 dark:text-paper">
            Pluses, minuses and the full scale
          </Link>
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
          <ul className="grid gap-px border border-cream-line bg-cream-line sm:grid-cols-2 dark:border-navy-600/70 dark:bg-navy-600/70">
            {recentReviews.map((r) => (
              <li key={r.id} className="bg-cream dark:bg-navy-900">
                <Link href={`/ta/${r.ta_id}`} className="group flex h-full gap-4 p-4 transition-colors hover:bg-cream-deep dark:hover:bg-navy-800">
                  <span className="flex w-[52px] shrink-0 justify-center pt-0.5">
                    <GradeMark avg={r.overall} size="sm" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-serif text-[18px] font-bold leading-snug text-navy-900 group-hover:text-navy-700 dark:text-paper dark:group-hover:text-gold-400">
                      {r.ta_name}
                      <span className="ml-2 font-sans text-[13px] font-semibold tracking-wide text-navy-500 dark:text-navy-300">{r.course_code}</span>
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

      <section className="flex flex-col gap-4 rounded-[2px] border border-gold-500 bg-gold-400 p-6 shadow-paper text-navy-950 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-[26px] font-bold leading-tight">Had a TA this semester?</h2>
          <p className="mt-2 text-sm">
            Two minutes of your time saves the next class some guesswork. Not on the roster?{' '}
            <Link href="/ta/new" className="font-semibold underline underline-offset-2">Add them</Link>.
          </p>
        </div>
        <Link href="/review/new" className="btn shrink-0 bg-navy-950 text-paper hover:bg-navy-800">
          Write a review
        </Link>
      </section>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p className="module py-8 text-center text-sm text-navy-500 dark:text-navy-200">{text}</p>;
}
