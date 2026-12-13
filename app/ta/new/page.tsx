import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getSessionInfo } from '@/lib/supabase/server';
import AddTAForm from './AddTAForm';
import VerifyNotice from '@/components/VerifyNotice';

export const metadata: Metadata = { title: 'Add a TA' };
export const dynamic = 'force-dynamic';

export default async function AddTAPage() {
  const { supabase, user, isVerified } = await getSessionInfo();
  if (!user) redirect('/login?next=/ta/new');

  const [{ data: depts }, { data: courses }] = await Promise.all([
    supabase.from('ta_summaries').select('department'),
    supabase.from('courses').select('code, name').order('code'),
  ]);
  const departments = [...new Set((depts ?? []).map((d) => d.department as string))].sort();

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div>
        <h1 className="font-serif text-2xl font-bold leading-tight tracking-[-0.01em] sm:text-4xl text-navy-900 dark:text-paper">Add a TA</h1>
        <p className="mt-1 text-sm text-navy-600 dark:text-navy-200">
          Can’t find your TA? Submit them below. A moderator reviews every submission before it appears on the site.
        </p>
      </div>
      {isVerified ? <AddTAForm departments={departments} courses={courses ?? []} /> : <VerifyNotice email={user.email ?? ''} />}
    </div>
  );
}
