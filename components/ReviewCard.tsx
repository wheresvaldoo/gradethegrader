'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import Stars from './Stars';
import { CATEGORIES, REPORT_REASONS } from '@/lib/constants';
import { timeAgo } from '@/lib/format';
import { reportReview, voteReview } from '@/app/actions';
import type { PublicReview } from '@/lib/types';

type Props = { review: PublicReview; loggedIn: boolean; myVote: boolean | null; isMine: boolean };

export default function ReviewCard({ review, loggedIn, myVote, isMine }: Props) {
  const [vote, setVote] = useState<boolean | null>(myVote);
  const [counts, setCounts] = useState({ up: review.helpful_count, down: review.not_helpful_count });
  const [msg, setMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [reporting, setReporting] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleVote(helpful: boolean) {
    if (!loggedIn) return setMsg({ text: 'Log in to vote.', error: true });
    if (isMine) return setMsg({ text: 'You can’t vote on your own review.', error: true });
    const prev = { vote, counts };
    // Optimistic update
    const next = vote === helpful ? null : helpful;
    const c = { ...counts };
    if (vote === true) c.up--;
    if (vote === false) c.down--;
    if (next === true) c.up++;
    if (next === false) c.down++;
    setVote(next);
    setCounts(c);
    startTransition(async () => {
      const res = await voteReview(review.id, helpful);
      if (!res.ok) {
        setVote(prev.vote);
        setCounts(prev.counts);
        setMsg({ text: res.error ?? 'Could not save vote.', error: true });
      }
    });
  }

  return (
    <article className="card p-4 sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-navy-50 text-lg font-bold tabular-nums text-navy-800 dark:bg-navy-800 dark:text-gold-300">
            {Number(review.overall).toFixed(1)}
          </div>
          <div>
            <Stars value={review.overall} size={15} />
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="chip">{review.course_code}</span>
              <span>{review.semester}</span>
              <span aria-hidden>·</span>
              <time dateTime={review.created_at}>{timeAgo(review.created_at)}</time>
            </div>
          </div>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            review.would_take_again
              ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
              : 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
          }`}
        >
          {review.would_take_again ? 'Would take again' : 'Would not take again'}
        </span>
      </header>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-4">
        {CATEGORIES.map((c) => (
          <div key={c.key} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 dark:bg-navy-950/60">
            <dt className="text-slate-500 dark:text-slate-400">{c.label}</dt>
            <dd className="font-semibold tabular-nums text-navy-800 dark:text-gold-300">{review[c.key]}</dd>
          </div>
        ))}
      </dl>

      {review.comment && <p className="mt-4 whitespace-pre-line break-words text-sm leading-relaxed text-slate-700 dark:text-slate-200">{review.comment}</p>}

      <footer className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs dark:border-navy-800">
        <span className="mr-1 text-slate-500 dark:text-slate-400">Was this helpful?</span>
        <VoteButton active={vote === true} disabled={pending} onClick={() => handleVote(true)} label="Helpful" count={counts.up} up />
        <VoteButton active={vote === false} disabled={pending} onClick={() => handleVote(false)} label="Not helpful" count={counts.down} />
        {isMine && <span className="ml-1 text-slate-400">(your review)</span>}
        <button
          type="button"
          onClick={() => (loggedIn ? setReporting((r) => !r) : setMsg({ text: 'Log in to report a review.', error: true }))}
          className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100 hover:text-red-600 dark:text-slate-400 dark:hover:bg-navy-800"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 22V4M4 4h13l-2 4 2 4H4" />
          </svg>
          Report
        </button>
      </footer>

      {msg && (
        <p className={`mt-2 text-xs ${msg.error ? 'text-red-600 dark:text-red-400' : 'text-green-700 dark:text-green-400'}`}>
          {msg.text} {!loggedIn && msg.error && <Link href="/login" className="underline">Log in</Link>}
        </p>
      )}

      {reporting && (
        <ReportForm
          onDone={(m) => {
            setReporting(false);
            setMsg(m);
          }}
          reviewId={review.id}
        />
      )}
    </article>
  );
}

function VoteButton({ active, disabled, onClick, label, count, up }: { active: boolean; disabled: boolean; onClick: () => void; label: string; count: number; up?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-medium transition ${
        active
          ? 'border-navy-700 bg-navy-700 text-white dark:border-gold-400 dark:bg-gold-400 dark:text-navy-950'
          : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-navy-700 dark:text-slate-300 dark:hover:bg-navy-800'
      }`}
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={up ? '' : 'rotate-180'}>
        <path d="M7 10v11M15 5.9L14 10h5.8a2 2 0 0 1 2 2.4l-1.4 7A2 2 0 0 1 18.4 21H7V10l4-8a3 3 0 0 1 4 3.9z" />
      </svg>
      {label} <span className="tabular-nums opacity-80">{count}</span>
    </button>
  );
}

function ReportForm({ reviewId, onDone }: { reviewId: string; onDone: (m: { text: string; error?: boolean } | null) => void }) {
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState('');

  return (
    <form
      className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-navy-700 dark:bg-navy-950/60"
      onSubmit={(e) => {
        e.preventDefault();
        if (!reason) return setError('Choose a reason.');
        startTransition(async () => {
          const res = await reportReview(reviewId, reason, details);
          if (res.ok) onDone({ text: res.message ?? 'Reported.' });
          else setError(res.error ?? 'Could not submit report.');
        });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
        <label>
          <span className="label text-xs">Reason</span>
          <select className="input py-2" value={reason} onChange={(e) => setReason(e.target.value)} required>
            <option value="">Select a reason…</option>
            {REPORT_REASONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="label text-xs">Details (optional)</span>
          <input className="input py-2" maxLength={300} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Anything moderators should know" />
        </label>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-ghost px-3 py-1.5 text-xs" onClick={() => onDone(null)}>
          Cancel
        </button>
        <button className="btn-danger px-3 py-1.5 text-xs" disabled={pending}>
          {pending ? 'Sending…' : 'Submit report'}
        </button>
      </div>
    </form>
  );
}
