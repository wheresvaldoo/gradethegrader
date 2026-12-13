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
        <h1 className="font-serif text-3xl font-bold leading-tight tracking-[-0.01em] sm:text-4xl text-navy-900 dark:text-paper">Grade your TA</h1>
        <p className="mt-2 text-navy-700 dark:text-navy-100">
          Your name and email are never shown. Write the review you’d have wanted to read before the semester started.
        </p>
      </div>
      <GuidelinesBanner />
      {!isVerified ? (
        <VerifyNotice email={user.email ?? ''} />
      ) : (
        <ReviewForm tas={taOptions} initialTaId={searchParams.ta ?? ''} alreadyReviewed={alreadyReviewed} />
      )}
      <p className="text-center text-sm text-navy-600 dark:text-navy-200">
        TA not listed? <Link href="/ta/new" className="link font-medium">Add them</Link>.
      </p>
    </div>
  );
}
