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
        <h1 className="font-serif text-3xl font-bold leading-tight tracking-[-0.01em] sm:text-4xl text-navy-900 dark:text-paper">Moderation</h1>
        <p className="text-sm text-navy-500 dark:text-navy-200">Moderate reports, approve TAs, and remove reviews.</p>
      </div>

      <nav className="flex gap-1 overflow-x-auto border-b-2 border-navy-900/80 dark:border-navy-600/70">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={`/admin?tab=${t.key}`}
            className={`flex shrink-0 items-center gap-2 px-3 py-2 text-sm font-medium ${
              tab === t.key ? '-mb-0.5 border-b-[3px] border-gold-400 text-navy-900 dark:text-paper' : 'text-navy-500 hover:text-navy-900 dark:text-navy-200 dark:hover:text-paper'
            }`}
          >
            {t.label}
            {t.count != null && t.count > 0 && <span className="bg-alert-600 px-1.5 font-mono text-[13px] font-semibold text-white">{t.count}</span>}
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
  if (!ids.length) return <Empty text="No open reports. Nothing to grade." />;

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
                <Link href={`/ta/${rev.ta_id}`} className="font-semibold text-navy-800 hover:underline dark:text-paper">{taName[rev.ta_id] ?? 'TA'}</Link>
                <span className="text-navy-500"> · {rev.course_code} · {rev.semester} · overall {Number(rev.overall).toFixed(1)}</span>
              </div>
              <span className="border border-alert-600/60 bg-alert-500/[0.06] px-1.5 py-0.5 font-mono text-[13px] font-semibold uppercase tracking-[0.06em] text-alert-700 dark:text-alert-300">
                {reps.length} report{reps.length > 1 ? 's' : ''}
              </span>
            </div>
            <blockquote className="mt-3 border border-navy-900/10 bg-paper-deep/60 px-4 py-2 text-sm text-navy-700 dark:bg-navy-950 dark:text-navy-100">
              {rev.comment ?? <em className="text-navy-400">No comment (ratings only)</em>}
            </blockquote>
            <ul className="mt-3 space-y-1 text-xs text-navy-600 dark:text-navy-200">
              {reps.map((r) => (
                <li key={r.id}>
                  <strong>{reasonLabel(r.reason)}</strong>
                  {r.details ? `: ${r.details}` : ''} <span className="text-navy-400">({timeAgo(r.created_at)})</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <form action={adminDismissReports}>
                <input type="hidden" name="review_id" value={rev.id} />
                <button className="btn-ghost px-3 py-1.5 text-xs">Dismiss reports</button>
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
              <div className="font-semibold text-navy-900 dark:text-paper">{t.name}</div>
              <div className="text-sm text-navy-500 dark:text-navy-200">{t.department}</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {courses.map((c) => (
                  <span key={c.code} className="chip" title={c.name}>{c.code}</span>
                ))}
                <span className="text-xs text-navy-400">submitted {timeAgo(t.created_at)}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <form action={adminSetTAStatus}>
                <input type="hidden" name="id" value={t.id} />
                <input type="hidden" name="status" value="rejected" />
                <button className="btn-ghost px-3 py-1.5 text-xs">Reject</button>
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
        <div className="card divide-y divide-navy-900/10 dark:divide-navy-600/70">
          {(reviews as PublicReview[]).map((r) => (
            <div key={r.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 text-sm">
                <div>
                  <Link href={`/ta/${r.ta_id}`} className="font-semibold text-navy-800 hover:underline dark:text-paper">{taName[r.ta_id] ?? 'TA'}</Link>
                  <span className="text-navy-500"> · {r.course_code} · {Number(r.overall).toFixed(1)}★ · {timeAgo(r.created_at)}</span>
                </div>
                <p className="mt-1 break-words text-navy-600 dark:text-navy-200">{r.comment ?? <em className="text-navy-400">No comment</em>}</p>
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
  return <div className="card p-10 text-center text-sm text-navy-500 dark:text-navy-200">{text}</div>;
}
