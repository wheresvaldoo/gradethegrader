import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getSessionInfo } from '@/lib/supabase/server';
import RatingBadge from '@/components/RatingBadge';
import CategoryBars from '@/components/CategoryBars';
import ReviewCard from '@/components/ReviewCard';
import FilterSelect from '@/components/FilterSelect';
import GuidelinesBanner from '@/components/GuidelinesBanner';
import GradeScale from '@/components/GradeScale';
import { MIN_REVIEWS_FOR_AVERAGE, REVIEW_SORTS } from '@/lib/constants';
import { reviewCountLabel } from '@/lib/format';
import type { PublicReview, TASummary } from '@/lib/types';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f-]{36}$/i;

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  if (!UUID.test(params.id)) return { title: 'TA not found' };
  const { supabase } = await getSessionInfo();
  const { data } = await supabase.from('ta_summaries').select('name, department').eq('id', params.id).maybeSingle();
  return { title: data ? `${data.name} (${data.department})` : 'TA not found' };
}

export default async function TAProfilePage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { sort?: string; course?: string; posted?: string };
}) {
  if (!UUID.test(params.id)) notFound();
  const { supabase, user } = await getSessionInfo();

  const { data: taData } = await supabase.from('ta_summaries').select('*').eq('id', params.id).maybeSingle();
  if (!taData) notFound();
  const ta = taData as TASummary;

  const sort = REVIEW_SORTS.some((s) => s.value === searchParams.sort) ? searchParams.sort! : 'newest';
  const course = ta.course_codes.includes(searchParams.course ?? '') ? searchParams.course! : '';

  let rq = supabase.from('public_reviews').select('*').eq('ta_id', ta.id);
  if (course) rq = rq.eq('course_code', course);
  switch (sort) {
    case 'oldest':
      rq = rq.order('created_at', { ascending: true });
      break;
    case 'highest':
      rq = rq.order('overall', { ascending: false }).order('created_at', { ascending: false });
      break;
    case 'lowest':
      rq = rq.order('overall', { ascending: true }).order('created_at', { ascending: false });
      break;
    case 'helpful':
      rq = rq.order('helpful_count', { ascending: false }).order('created_at', { ascending: false });
      break;
    default:
      rq = rq.order('created_at', { ascending: false });
  }
  const { data: reviewData } = await rq;
  const reviews = (reviewData ?? []) as PublicReview[];

  // The current user's own votes (so buttons render as selected) and own reviews (so they can't vote on them).
  let myVotes: Record<string, boolean> = {};
  let myReviewIds = new Set<string>();
  if (user && reviews.length) {
    const ids = reviews.map((r) => r.id);
    const [{ data: votes }, { data: mine }] = await Promise.all([
      supabase.from('review_votes').select('review_id, helpful').in('review_id', ids),
      supabase.from('reviews').select('id').eq('ta_id', ta.id).eq('user_id', user.id),
    ]);
    myVotes = Object.fromEntries((votes ?? []).map((v) => [v.review_id, v.helpful]));
    myReviewIds = new Set((mine ?? []).map((r) => r.id));
  }

  const enough = ta.review_count >= MIN_REVIEWS_FOR_AVERAGE;

  return (
    <div className="space-y-8">
      {searchParams.posted && (
        <p role="status" className="border-l-[3px] border-green-700 bg-green-700/[0.07] px-4 py-2.5 text-sm text-green-900 dark:border-green-400 dark:text-green-200">
          Thanks. Your review is posted, and it’s anonymous.
        </p>
      )}

      {/* The report card */}
      <section className="sheet margin-rule overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-navy-900/80 bg-navy-800 px-5 py-2 text-paper sm:px-7 dark:border-paper/20 dark:bg-navy-800">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em]">Teaching assistant report card</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-gold-300">Student evaluations</span>
        </div>

        <div className="grid gap-6 px-5 py-6 sm:grid-cols-[1fr_auto] sm:px-7">
          <div className="min-w-0 space-y-4">
            <Field label="Name">
              <h1 className="text-3xl font-bold leading-tight text-navy-900 sm:text-4xl dark:text-paper">{ta.name}</h1>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Department">
                <span className="text-navy-800 dark:text-navy-100">{ta.department}</span>
              </Field>
              <Field label="Courses">
                <span className="flex flex-wrap gap-1.5">
                  {ta.course_codes.map((c) => (
                    <Link key={c} href={`/search?course=${encodeURIComponent(c)}`} className="chip hover:border-pen-500 hover:text-pen-600">
                      {c}
                    </Link>
                  ))}
                </span>
              </Field>
            </div>
            {enough && ta.would_take_again_pct != null && (
              <Field label="Would take again">
                <span className="text-navy-800 dark:text-navy-100">
                  <span className="font-pen text-3xl font-bold leading-none text-pen-600 dark:text-pen-400">{ta.would_take_again_pct}%</span>
                  <span className="ml-2 font-mono text-xs text-navy-500 dark:text-navy-200">of {reviewCountLabel(ta.review_count)}</span>
                </span>
              </Field>
            )}
          </div>

          <div className="flex flex-col items-start gap-1 sm:items-end">
            <span className="caption">Overall</span>
            <RatingBadge avg={ta.avg_overall} count={ta.review_count} size="lg" />
          </div>
        </div>

        <div className="border-t border-navy-900/15 px-5 py-5 sm:px-7 dark:border-paper/10">
          {enough ? (
            <CategoryBars ta={ta} />
          ) : (
            <p className="text-sm text-navy-600 dark:text-navy-200">
              <span className="font-semibold text-navy-800 dark:text-paper">Not enough reviews yet.</span> Grades show up once {MIN_REVIEWS_FOR_AVERAGE} students
              have weighed in, so one review can’t define anyone. {reviewCountLabel(ta.review_count)} so far.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-navy-900/15 bg-paper-deep/60 px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-7 dark:border-paper/10 dark:bg-navy-950/40">
          <details className="text-sm text-navy-700 dark:text-navy-100">
            <summary className="cursor-pointer select-none font-medium hover:underline">What do these letter grades mean?</summary>
            <div className="mt-3 max-w-md">
              <GradeScale />
            </div>
          </details>
          <Link href={`/review/new?ta=${ta.id}`} className="btn-primary shrink-0">Grade this TA</Link>
        </div>
      </section>

      <GuidelinesBanner />

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-serif text-2xl font-bold text-navy-900 dark:text-paper">
            What students said <span className="font-mono text-base font-normal text-navy-400">({reviews.length})</span>
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:w-96">
            <FilterSelect
              label="Course"
              param="course"
              value={course}
              params={{ sort, course }}
              options={ta.course_codes}
              allLabel="All courses"
              basePath={`/ta/${ta.id}`}
            />
            <FilterSelect
              label="Sort"
              param="sort"
              value={sort}
              params={{ sort, course }}
              options={REVIEW_SORTS.map((s) => ({ ...s }))}
              basePath={`/ta/${ta.id}`}
            />
          </div>
        </div>

        {reviews.length ? (
          <div className="border-t-2 border-navy-900/80 dark:border-paper/40">
            {reviews.map((r) => (
              <ReviewCard
                key={r.id}
                review={r}
                loggedIn={Boolean(user)}
                myVote={r.id in myVotes ? myVotes[r.id] : null}
                isMine={myReviewIds.has(r.id)}
              />
            ))}
          </div>
        ) : (
          <p className="border-t-2 border-navy-900/80 py-8 text-center text-sm text-navy-600 dark:border-paper/40 dark:text-navy-200">
            No reviews {course ? `for ${course} ` : ''}yet.{' '}
            <Link href={`/review/new?ta=${ta.id}`} className="link font-medium text-navy-800 dark:text-paper">
              Be the first
            </Link>
            .
          </p>
        )}
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="caption mb-0.5">{label}</div>
      <div className="border-b border-navy-900/25 pb-1 dark:border-paper/20">{children}</div>
    </div>
  );
}
