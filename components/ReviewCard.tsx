'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import GradeMark from './GradeMark';
import { letterGrade } from '@/lib/grades';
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
    <article className="grid grid-cols-[auto_1fr] gap-x-4 border-b border-cream-line bg-cream px-4 py-5 sm:gap-x-6 sm:px-5 dark:border-navy-600/70 dark:bg-navy-900">
      {/* The review's overall grade as a patch */}
      <div className="flex w-[60px] flex-col items-center gap-1 pt-0.5">
        <GradeMark avg={review.overall} size="md" />
        <span className="font-mono text-[13px] font-semibold text-navy-500 dark:text-navy-200">{Number(review.overall).toFixed(1)}/5</span>
      </div>

      <div className="min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-navy-500 dark:text-navy-200">
            <span className="chip">{review.course_code}</span>
            <span>{review.semester}</span>
            <span aria-hidden>·</span>
            <time dateTime={review.created_at}>{timeAgo(review.created_at)}</time>
            {isMine && <span className="font-semibold text-navy-800 dark:text-gold-300">· your review</span>}
          </div>
          <span
            className={`rounded-[2px] px-2 py-0.5 font-sans text-[12px] font-semibold uppercase tracking-[0.06em] ${
              review.would_take_again
                ? 'bg-navy-900 text-gold-300 dark:bg-gold-400 dark:text-navy-950'
                : 'border border-navy-900/30 text-navy-700 dark:border-navy-400 dark:text-navy-100'
            }`}
          >
            {review.would_take_again ? 'Would take again' : 'Would not take again'}
          </span>
        </header>

        <dl className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-navy-600 dark:text-navy-200">
          {CATEGORIES.map((c) => (
            <div key={c.key} className="flex items-baseline gap-1">
              <dt>{c.label}</dt>
              <dd className="font-hand text-[19px] font-bold leading-none text-navy-800 dark:text-gold-400" title={`${review[c.key]} of 5 stars`}>
                {letterGrade(review[c.key])}
              </dd>
            </div>
          ))}
        </dl>

        {review.comment && (
          <p className="mt-3 whitespace-pre-line max-w-[68ch] break-words text-[15px] leading-relaxed text-navy-900 dark:text-paper">{review.comment}</p>
        )}

        <footer className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="mr-1 text-navy-500 dark:text-navy-200">Helpful?</span>
          <VoteButton active={vote === true} disabled={pending} onClick={() => handleVote(true)} label="Yes" count={counts.up} />
          <VoteButton active={vote === false} disabled={pending} onClick={() => handleVote(false)} label="No" count={counts.down} />
          <button
            type="button"
            onClick={() => (loggedIn ? setReporting((r) => !r) : setMsg({ text: 'Log in to report a review.', error: true }))}
            className="ml-auto text-navy-500 underline-offset-2 hover:text-navy-900 hover:underline dark:text-navy-200 dark:hover:text-paper"
          >
            Report
          </button>
        </footer>

        {msg && (
          <p className={`mt-2 text-xs ${msg.error ? 'text-alert-600 dark:text-alert-400' : 'text-green-800 dark:text-green-300'}`}>
            {msg.text} {!loggedIn && msg.error && <Link href="/login" className="link">Log in</Link>}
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
      </div>
    </article>
  );
}

function VoteButton({ active, disabled, onClick, label, count }: { active: boolean; disabled: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      aria-label={`${label === 'Yes' ? 'Helpful' : 'Not helpful'} (${count})`}
      className={`border px-2.5 py-1 font-semibold transition-colors ${
        active
          ? 'border-navy-900 bg-navy-900 text-paper dark:border-gold-400 dark:bg-gold-400 dark:text-navy-950'
          : 'border-navy-900/25 text-navy-800 hover:border-navy-900 dark:border-navy-500 dark:text-navy-100 dark:hover:border-paper'
      }`}
    >
      {label} <span className="font-mono opacity-70">{count}</span>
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
      className="mt-3 space-y-3 border border-dashed border-navy-900/25 bg-cream-deep p-3 dark:border-navy-500 dark:bg-navy-950"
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
      {error && <p className="text-xs text-alert-600">{error}</p>}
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
