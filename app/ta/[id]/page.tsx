import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getSessionInfo } from '@/lib/supabase/server';
import GradeMark from '@/components/GradeMark';
import Stars from '@/components/Stars';
import CategoryBars from '@/components/CategoryBars';
import ReviewCard from '@/components/ReviewCard';
import FilterSelect from '@/components/FilterSelect';
import GuidelinesBanner from '@/components/GuidelinesBanner';
import GradeScale from '@/components/GradeScale';
import { MIN_REVIEWS_FOR_AVERAGE, REVIEW_SORTS } from '@/lib/constants';
import { formatAvg, reviewCountLabel } from '@/lib/format';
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
        <p role="status" className="border border-green-700/40 bg-green-700/[0.07] px-4 py-2.5 text-sm text-green-900 dark:border-green-400 dark:text-green-200">
          Thanks. Your review is posted, and it’s anonymous.
        </p>
      )}

      {/* The report card */}
      <section className="sheet overflow-hidden">
        <div className="felt grid gap-5 px-5 py-6 sm:grid-cols-[1fr_auto] sm:items-center sm:px-7">
          <div className="min-w-0">
            <h1 className="font-display text-[34px] leading-[1.02] text-paper sm:text-[46px]">{ta.name}</h1>
            <p className="mt-2 font-serif text-lg font-semibold uppercase tracking-[0.06em] text-gold-300">{ta.department}</p>
          </div>
          <div className="flex flex-col items-start gap-1.5 sm:items-end">
            <span className="font-serif text-[13px] font-semibold uppercase tracking-[0.08em] text-navy-200">Overall</span>
            <OverallOnFelt avg={ta.avg_overall} count={ta.review_count} />
          </div>
        </div>
        <div className="cuff" />

        <dl className="grid divide-y divide-navy-900/10 border-b border-navy-900/15 sm:grid-cols-[1.4fr_1fr_1fr] sm:divide-x sm:divide-y-0 dark:divide-paper/10 dark:border-paper/10">
          <Segment label="Courses">
            <span className="flex flex-wrap gap-1.5">
              {ta.course_codes.map((c) => (
                <Link key={c} href={`/search?course=${encodeURIComponent(c)}`} className="chip hover:border-navy-700 hover:bg-gold-100 dark:hover:bg-navy-800">
                  {c}
                </Link>
              ))}
            </span>
          </Segment>
          <Segment label="Would take again">
            {enough && ta.would_take_again_pct != null ? (
              <span className="font-display text-[28px] leading-none text-navy-900 dark:text-gold-300">{ta.would_take_again_pct}%</span>
            ) : (
              <span className="text-sm text-navy-500 dark:text-navy-300">Not enough reviews yet</span>
            )}
          </Segment>
          <Segment label="Reviews">
            <span className="font-display text-[28px] leading-none text-navy-900 dark:text-paper">{ta.review_count}</span>
          </Segment>
        </dl>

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
            What students said <span className="font-mono text-lg font-semibold text-navy-400">({reviews.length})</span>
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
          <div className="border-t-[3px] border-navy-800 dark:border-gold-400">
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
          <p className="border-t-[3px] border-navy-800 py-8 text-center text-sm text-navy-600 dark:border-gold-400 dark:text-navy-200">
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

function Segment({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-5 py-3.5 sm:px-7">
      <dt className="caption mb-1.5">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** The overall grade on the navy header: patch, stars, score and count. */
function OverallOnFelt({ avg, count }: { avg: number | null; count: number }) {
  if (avg == null || count < MIN_REVIEWS_FOR_AVERAGE) {
    return (
      <div className="flex items-center gap-3">
        <span className="stitch grid h-[88px] w-[88px] place-items-center rounded-[6px] text-navy-300" aria-hidden>
          <span className="font-serif text-[13px] font-semibold uppercase tracking-[0.08em]">Inc.</span>
        </span>
        <div className="leading-tight">
          <div className="font-serif text-xl font-bold uppercase tracking-[0.04em] text-paper">Incomplete</div>
          <div className="text-sm text-navy-200">Not enough reviews yet · {reviewCountLabel(count)}</div>
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-4">
      <GradeMark avg={avg} size="lg" />
      <div className="leading-tight">
        <Stars value={avg} size={18} onDark />
        <div className="mt-1 font-mono text-base font-semibold text-navy-100">
          {formatAvg(avg)}/5 · {reviewCountLabel(count)}
        </div>
      </div>
    </div>
  );
}
