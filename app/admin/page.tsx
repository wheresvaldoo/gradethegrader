import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getSessionInfo } from '@/lib/supabase/server';
import { adminDeleteReview, adminDismissReports, adminSetTAStatus } from '@/app/actions';
import { REPORT_REASONS } from '@/lib/constants';
import { sanitizeSearch, timeAgo } from '@/lib/format';
import ConfirmButton from '@/components/ConfirmButton';
import type { PublicReview } from '@/lib/types';

export const metadata: Metadata = { title: 'Admin', robots: { index: false } };
export const dynamic = 'force-dynamic';

const reasonLabel = (v: string) => REPORT_REASONS.find((r) => r.value === v)?.label ?? v;

export default async function AdminPage({ searchParams }: { searchParams: { tab?: string; q?: string } }) {
  const { supabase, isAdmin } = await getSessionInfo();
  if (!isAdmin) notFound();

  const tab = ['reports', 'tas', 'reviews'].includes(searchParams.tab ?? '') ? searchParams.tab! : 'reports';

  // Counts for the tab badges
  const [{ count: openReports }, { count: pendingTAs }] = await Promise.all([
    supabase.from('reports').select('id', { count: 'exact', head: true }).eq('status', 'open'),
    supabase.from('tas').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
  ]);

  const tabs = [
    { key: 'reports', label: 'Reported reviews', count: openReports ?? 0 },
    { key: 'tas', label: 'Pending TAs', count: pendingTAs ?? 0 },
    { key: 'reviews', label: 'All reviews', count: null },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Admin dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Moderate reports, approve TAs, and remove reviews.</p>
      </div>

      <nav className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 dark:bg-navy-900">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={`/admin?tab=${t.key}`}
            className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
              tab === t.key ? 'bg-white text-navy-900 shadow-sm dark:bg-navy-800 dark:text-white' : 'text-slate-600 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {t.label}
            {t.count != null && t.count > 0 && <span className="rounded-full bg-gold-400 px-2 text-xs font-bold text-navy-950">{t.count}</span>}
          </Link>
        ))}
      </nav>

      {tab === 'reports' && <ReportsTab />}
      {tab === 'tas' && <PendingTAsTab />}
      {tab === 'reviews' && <AllReviewsTab q={searchParams.q ?? ''} />}
    </div>
  );
}

async function ReportsTab() {
  const { supabase } = await getSessionInfo();
  const { data: reports } = await supabase
    .from('reports')
    .select('id, review_id, reason, details, created_at')
    .eq('status', 'open')
    .order('created_at', { ascending: false });

  const byReview = new Map<string, NonNullable<typeof reports>>();
  for (const r of reports ?? []) byReview.set(r.review_id, [...(byReview.get(r.review_id) ?? []), r]);
  const ids = [...byReview.keys()];
  if (!ids.length) return <Empty text="No open reports. 🎉" />;

  const [{ data: reviews }, { data: tas }] = await Promise.all([
    supabase.from('public_reviews').select('*').in('id', ids),
    supabase.from('ta_summaries').select('id, name'),
  ]);
  const taName = Object.fromEntries((tas ?? []).map((t) => [t.id, t.name]));

  return (
    <div className="space-y-4">
      {(reviews as PublicReview[] | null)?.map((rev) => {
        const reps = byReview.get(rev.id) ?? [];
        return (
          <div key={rev.id} className="card p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-sm">
                <Link href={`/ta/${rev.ta_id}`} className="font-semibold text-navy-800 hover:underline dark:text-gold-300">{taName[rev.ta_id] ?? 'TA'}</Link>
                <span className="text-slate-500"> · {rev.course_code} · {rev.semester} · overall {Number(rev.overall).toFixed(1)}</span>
              </div>
              <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700 dark:bg-red-900/40 dark:text-red-300">
                {reps.length} report{reps.length > 1 ? 's' : ''}
              </span>
            </div>
            <blockquote className="mt-3 rounded-lg border-l-4 border-gold-400 bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:bg-navy-950/60 dark:text-slate-200">
              {rev.comment ?? <em className="text-slate-400">No comment (ratings only)</em>}
            </blockquote>
            <ul className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-400">
              {reps.map((r) => (
                <li key={r.id}>
                  <strong>{reasonLabel(r.reason)}</strong>
                  {r.details ? `: ${r.details}` : ''} <span className="text-slate-400">({timeAgo(r.created_at)})</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <form action={adminDismissReports}>
                <input type="hidden" name="review_id" value={rev.id} />
                <button className="btn-ghost border border-slate-300 px-3 py-1.5 text-xs dark:border-navy-700">Dismiss reports</button>
              </form>
              <form action={adminDeleteReview}>
                <input type="hidden" name="id" value={rev.id} />
                <input type="hidden" name="ta_id" value={rev.ta_id} />
                <ConfirmButton message="Delete this review permanently?" className="btn-danger px-3 py-1.5 text-xs">Delete review</ConfirmButton>
              </form>
            </div>
          </div>
        );
      })}
    </div>
  );
}

async function PendingTAsTab() {
  const { supabase } = await getSessionInfo();
  const { data: pending } = await supabase
    .from('tas')
    .select('id, name, department, created_at, ta_courses(courses(code, name))')
    .eq('status', 'pending')
    .order('created_at', { ascending: true });

  if (!pending?.length) return <Empty text="No TAs waiting for approval." />;

  return (
    <div className="space-y-3">
      {pending.map((t) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const courses = ((t.ta_courses as any[]) ?? []).map((tc) => tc.courses).filter(Boolean) as { code: string; name: string }[];
        return (
          <div key={t.id} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-semibold text-navy-900 dark:text-white">{t.name}</div>
              <div className="text-sm text-slate-500 dark:text-slate-400">{t.department}</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {courses.map((c) => (
                  <span key={c.code} className="chip" title={c.name}>{c.code}</span>
                ))}
                <span className="text-xs text-slate-400">submitted {timeAgo(t.created_at)}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <form action={adminSetTAStatus}>
                <input type="hidden" name="id" value={t.id} />
                <input type="hidden" name="status" value="rejected" />
                <button className="btn-ghost border border-slate-300 px-3 py-1.5 text-xs dark:border-navy-700">Reject</button>
              </form>
              <form action={adminSetTAStatus}>
                <input type="hidden" name="id" value={t.id} />
                <input type="hidden" name="status" value="approved" />
                <button className="btn-gold px-3 py-1.5 text-xs">Approve</button>
              </form>
            </div>
          </div>
        );
      })}
    </div>
  );
}

async function AllReviewsTab({ q }: { q: string }) {
  const { supabase } = await getSessionInfo();
  const { data: tas } = await supabase.from('ta_summaries').select('id, name');
  const taName = Object.fromEntries((tas ?? []).map((t) => [t.id, t.name as string]));

  let query = supabase.from('public_reviews').select('*').order('created_at', { ascending: false }).limit(50);
  const term = sanitizeSearch(q);
  if (term) {
    const taIds = (tas ?? []).filter((t) => (t.name as string).toLowerCase().includes(term.toLowerCase())).map((t) => t.id);
    query = taIds.length
      ? query.or(`comment.ilike.%${term}%,course_code.ilike.%${term}%,ta_id.in.(${taIds.join(',')})`)
      : query.or(`comment.ilike.%${term}%,course_code.ilike.%${term}%`);
  }
  const { data: reviews } = await query;

  return (
    <div className="space-y-4">
      <form className="flex gap-2">
        <input type="hidden" name="tab" value="reviews" />
        <input name="q" defaultValue={q} className="input" placeholder="Search comments, TA name, or course…" />
        <button className="btn-primary">Search</button>
      </form>
      {!reviews?.length ? (
        <Empty text="No reviews found." />
      ) : (
        <div className="card divide-y divide-slate-100 dark:divide-navy-800">
          {(reviews as PublicReview[]).map((r) => (
            <div key={r.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 text-sm">
                <div>
                  <Link href={`/ta/${r.ta_id}`} className="font-semibold text-navy-800 hover:underline dark:text-gold-300">{taName[r.ta_id] ?? 'TA'}</Link>
                  <span className="text-slate-500"> · {r.course_code} · {Number(r.overall).toFixed(1)}★ · {timeAgo(r.created_at)}</span>
                </div>
                <p className="mt-1 break-words text-slate-600 dark:text-slate-300">{r.comment ?? <em className="text-slate-400">No comment</em>}</p>
              </div>
              <form action={adminDeleteReview} className="shrink-0">
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="ta_id" value={r.ta_id} />
                <ConfirmButton message="Delete this review permanently?" className="btn-danger px-3 py-1.5 text-xs">Delete</ConfirmButton>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="card p-10 text-center text-sm text-slate-500 dark:text-slate-400">{text}</div>;
}
