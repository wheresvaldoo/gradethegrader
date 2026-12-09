import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getSessionInfo } from '@/lib/supabase/server';
import RatingBadge from '@/components/RatingBadge';
import CategoryBars from '@/components/CategoryBars';
import ReviewCard from '@/components/ReviewCard';
import FilterSelect from '@/components/FilterSelect';
import GuidelinesBanner from '@/components/GuidelinesBanner';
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
    <div className="space-y-6">
      {searchParams.posted && (
        <div className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-800 dark:border-green-700 dark:bg-green-900/30 dark:text-green-200">
          Thanks! Your anonymous review has been posted.
        </div>
      )}

      <section className="card overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-navy-700 via-navy-500 to-gold-400" />
        <div className="flex flex-col gap-6 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold text-navy-900 sm:text-3xl dark:text-white">{ta.name}</h1>
            <p className="mt-1 text-slate-600 dark:text-slate-300">{ta.department}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {ta.course_codes.map((c) => (
                <Link key={c} href={`/search?course=${encodeURIComponent(c)}`} className="chip hover:bg-gold-100 dark:hover:bg-navy-700">
                  {c}
                </Link>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:items-end">
            <RatingBadge avg={ta.avg_overall} count={ta.review_count} size="lg" />
            {enough && ta.would_take_again_pct != null && (
              <div className="text-sm text-slate-600 dark:text-slate-300">
                <span className="text-lg font-bold text-navy-800 dark:text-gold-300">{ta.would_take_again_pct}%</span> would take again
                <span className="ml-1 text-xs text-slate-400">({reviewCountLabel(ta.review_count)})</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:px-6 dark:border-navy-800">
          <Link href={`/review/new?ta=${ta.id}`} className="btn-primary">Rate this TA</Link>
        </div>
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="mb-4 font-semibold text-navy-900 dark:text-white">Category breakdown</h2>
        {enough ? (
          <CategoryBars ta={ta} />
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Not enough reviews yet. Averages appear after {MIN_REVIEWS_FOR_AVERAGE} reviews ({reviewCountLabel(ta.review_count)} so far).
          </p>
        )}
      </section>

      <GuidelinesBanner />

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-lg font-bold text-navy-900 dark:text-white">
            Reviews <span className="font-normal text-slate-400">({reviews.length})</span>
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
          reviews.map((r) => (
            <ReviewCard
              key={r.id}
              review={r}
              loggedIn={Boolean(user)}
              myVote={r.id in myVotes ? myVotes[r.id] : null}
              isMine={myReviewIds.has(r.id)}
            />
          ))
        ) : (
          <div className="card p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No reviews {course ? `for ${course} ` : ''}yet.{' '}
            <Link href={`/review/new?ta=${ta.id}`} className="font-medium text-navy-600 underline dark:text-gold-300">
              Write the first one
            </Link>
            .
          </div>
        )}
      </section>
    </div>
  );
}
