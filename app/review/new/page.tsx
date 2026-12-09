import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getSessionInfo } from '@/lib/supabase/server';
import ReviewForm from './ReviewForm';
import GuidelinesBanner from '@/components/GuidelinesBanner';
import VerifyNotice from '@/components/VerifyNotice';

export const metadata: Metadata = { title: 'Write a Review' };
export const dynamic = 'force-dynamic';

export default async function NewReviewPage({ searchParams }: { searchParams: { ta?: string } }) {
  const { supabase, user, isVerified } = await getSessionInfo();
  if (!user) redirect(`/login?next=${encodeURIComponent('/review/new' + (searchParams.ta ? `?ta=${searchParams.ta}` : ''))}`);

  const [{ data: tas }, { data: courses }, { data: mine }] = await Promise.all([
    supabase.from('ta_summaries').select('id, name, department, course_ids').order('name'),
    supabase.from('courses').select('id, code, name').order('code'),
    supabase.from('reviews').select('ta_id, course_id').eq('user_id', user.id),
  ]);

  const courseMap = Object.fromEntries((courses ?? []).map((c) => [c.id, c]));
  const taOptions = (tas ?? []).map((t) => ({
    id: t.id as string,
    name: t.name as string,
    department: t.department as string,
    courses: ((t.course_ids as string[]) ?? []).map((id) => courseMap[id]).filter(Boolean) as { id: string; code: string; name: string }[],
  }));
  const alreadyReviewed = (mine ?? []).map((r) => `${r.ta_id}:${r.course_id}`);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Write a review</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Your review is <strong>anonymous</strong>: your name and email are never shown. You can post one review per TA per course.
        </p>
      </div>
      <GuidelinesBanner />
      {!isVerified ? (
        <VerifyNotice email={user.email ?? ''} />
      ) : (
        <ReviewForm tas={taOptions} initialTaId={searchParams.ta ?? ''} alreadyReviewed={alreadyReviewed} />
      )}
      <p className="text-center text-sm text-slate-500 dark:text-slate-400">
        TA not listed? <Link href="/ta/new" className="font-medium text-navy-600 underline dark:text-gold-300">Submit them here</Link>.
      </p>
    </div>
  );
}
