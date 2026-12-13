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
        <p role="status" className="border border-gold-500 bg-gold-50 px-4 py-2.5 text-sm text-navy-900 dark:border-gold-400/60 dark:bg-navy-950 dark:text-paper">
          Thanks. Your review is posted, and it’s anonymous.
        </p>
      )}

      {/* The exam book: a navy cover with its label filled in by hand */}
      <section className="module overflow-hidden">
        <div className="bg-navy-700 px-3 pb-3 pt-3 sm:px-6 sm:pb-5 sm:pt-6 dark:bg-navy-800">
          <div className="grid gap-x-8 gap-y-5 rounded-[2px] border border-navy-950/40 bg-cream px-4 py-5 shadow-[inset_0_0_0_3px_theme(colors.cream.DEFAULT),inset_0_0_0_4px_theme(colors.cream.line)] sm:grid-cols-[1fr_auto] sm:px-7 sm:py-6 dark:border-navy-600 dark:bg-navy-950 dark:shadow-none">
            <div className="min-w-0 space-y-4">
              <Field label="Name">
                <h1 className="break-words font-hand text-[34px] font-bold leading-[1.05] text-navy-800 sm:text-[54px] dark:text-paper">{ta.name}</h1>
              </Field>
              <Field label="Department">
                <p className="font-hand text-[24px] leading-tight text-navy-800 dark:text-paper">{ta.department}</p>
              </Field>
              <Field label="Course">
                <span className="flex flex-wrap gap-1.5 pb-1">
                  {ta.course_codes.map((c) => (
                    <Link key={c} href={`/search?course=${encodeURIComponent(c)}`} className="chip hover:border-gold-500 hover:bg-gold-100 dark:hover:border-gold-400 dark:hover:bg-navy-800">
                      {c}
                    </Link>
                  ))}
                </span>
              </Field>
            </div>
            <div className="flex flex-col items-start gap-2 border-t border-dashed border-cream-line pt-4 sm:items-center sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0 dark:border-navy-600">
              <span className="caption">Grade</span>
              <RatingBadge avg={ta.avg_overall} count={ta.review_count} size="xl" delay={200} stacked />
            </div>
          </div>
          <p className="mt-3 flex justify-between gap-4 px-1 font-serif text-[13px] font-semibold uppercase tracking-[0.18em] text-navy-100 sm:mt-4">
            <span>Examination book</span>
            <span className="hidden sm:inline">Graded by Vanderbilt students</span>
          </p>
        </div>

        <dl className="grid grid-cols-2 divide-x divide-cream-line border-b border-cream-line dark:divide-navy-600/70 dark:border-navy-600/70">
          <Segment label="Would take again">
            {enough && ta.would_take_again_pct != null ? (
              <span className="font-serif text-[34px] font-bold leading-none text-navy-900 dark:text-gold-400">{ta.would_take_again_pct}%</span>
            ) : (
              <span className="text-sm text-navy-500 dark:text-navy-300">Not enough reviews yet</span>
            )}
          </Segment>
          <Segment label="Reviews">
            <span className="font-serif text-[34px] font-bold leading-none text-navy-900 dark:text-paper">{ta.review_count}</span>
          </Segment>
        </dl>

        <div className="px-5 py-5 sm:px-7">
          {enough ? (
            <CategoryBars ta={ta} />
          ) : (
            <p className="text-sm text-navy-600 dark:text-navy-200">
              <span className="font-semibold text-navy-800 dark:text-paper">Not enough reviews yet.</span> Grades show up once {MIN_REVIEWS_FOR_AVERAGE} students
              have weighed in, so one review can’t define anyone. {reviewCountLabel(ta.review_count)} so far.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-cream-line bg-cream-deep px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-7 dark:border-navy-600/70 dark:bg-navy-950">
          <details className="text-sm text-navy-700 dark:text-navy-100">
            <summary className="cursor-pointer select-none font-semibold hover:underline">What do these letter grades mean?</summary>
            <div className="mt-3 max-w-md">
              <GradeScale />
            </div>
          </details>
          <Link href={`/review/new?ta=${ta.id}`} className="btn-gold shrink-0">Grade this TA</Link>
        </div>
      </section>

      <GuidelinesBanner />

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="section-title">
            What students said <span className="font-sans text-lg font-semibold text-navy-400">({reviews.length})</span>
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
          <div className="overflow-hidden rounded-[2px] border border-b-0 border-cream-line shadow-paper dark:border-navy-600/70 dark:shadow-none">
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
          <p className="module py-8 text-center text-sm text-navy-600 dark:text-navy-200">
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
    <div className="grid grid-cols-[88px_1fr] items-end gap-3 border-b border-navy-900/25 sm:grid-cols-[110px_1fr] dark:border-navy-500">
      <span className="caption pb-1.5">{label}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function Segment({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-5 py-3.5 sm:px-7">
      <dt className="caption mb-1.5">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
