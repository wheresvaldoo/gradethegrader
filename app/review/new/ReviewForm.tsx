'use client';

import { useEffect, useMemo, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import StarInput from '@/components/StarInput';
import { submitReview } from '@/app/actions';
import { CATEGORIES, MAX_COMMENT_LENGTH, semesterOptions } from '@/lib/constants';
import { moderateComment } from '@/lib/moderation';
import { ensureGuest } from '@/lib/supabase/guest';

type TAOption = { id: string; name: string; department: string; courses: { id: string; code: string; name: string }[] };

export default function ReviewForm({ tas, initialTaId, alreadyReviewed }: { tas: TAOption[]; initialTaId: string; alreadyReviewed: string[] }) {
  const [state, action] = useFormState(submitReview, null);
  const [taId, setTaId] = useState(tas.some((t) => t.id === initialTaId) ? initialTaId : '');
  const [courseId, setCourseId] = useState('');
  const [comment, setComment] = useState('');
  const [taFilter, setTaFilter] = useState('');
  const [guestError, setGuestError] = useState<string | null>(null);

  // Opening the form quietly gives this browser a guest session, so posting needs no account.
  useEffect(() => {
    ensureGuest().then(setGuestError);
  }, []);

  const ta = tas.find((t) => t.id === taId);
  const semesters = useMemo(() => semesterOptions(), []);
  const moderation = useMemo(() => moderateComment(comment), [comment]);
  const duplicate = taId && courseId && alreadyReviewed.includes(`${taId}:${courseId}`);

  const filteredTAs = taFilter
    ? tas.filter((t) => `${t.name} ${t.department} ${t.courses.map((c) => c.code).join(' ')}`.toLowerCase().includes(taFilter.toLowerCase()))
    : tas;

  return (
    <form action={action} className="sheet divide-y divide-navy-900/15 dark:divide-navy-600/70">
      {/* Left empty by people; bots that fill every field are turned away. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-px w-px opacity-0" />
      {guestError && <p role="alert" className="px-5 py-3 text-sm text-alert-600 dark:text-alert-300">{guestError}</p>}
      <Section n={1} title="Which TA?">
        <input
          className="input mb-2"
          placeholder="Type to narrow the list…"
          value={taFilter}
          onChange={(e) => setTaFilter(e.target.value)}
          aria-label="Filter TAs"
        />
        <select
          id="ta_id"
          name="ta_id"
          className="input"
          value={taId}
          required
          onChange={(e) => {
            setTaId(e.target.value);
            setCourseId('');
          }}
        >
          <option value="">Select a TA…</option>
          {filteredTAs.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} ({t.department})
            </option>
          ))}
          {ta && !filteredTAs.includes(ta) && <option value={ta.id}>{ta.name} ({ta.department})</option>}
        </select>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="course_id">Course</label>
            <select id="course_id" name="course_id" className="input" value={courseId} onChange={(e) => setCourseId(e.target.value)} required disabled={!ta}>
              <option value="">{ta ? 'Select a course…' : 'Pick a TA first'}</option>
              {ta?.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} · {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="semester">Semester</label>
            <select id="semester" name="semester" className="input" required defaultValue="">
              <option value="" disabled>Select a semester…</option>
              {semesters.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        {duplicate && <p className="mt-2 text-sm text-alert-600 dark:text-alert-400">You’ve already reviewed this TA for this course.</p>}
      </Section>

      <Section n={2} title="Grade them" note="5★ = A, 4★ = B, 3★ = C, 2★ = D, 1★ = F">
        {CATEGORIES.map((c) => (
          <StarInput key={c.key} name={c.key} label={c.label} hint={c.hint} />
        ))}
      </Section>

      <Section n={3} title="Would you take this TA again?">
        <div className="grid grid-cols-2 gap-3">
          {[
            { v: 'yes', l: 'Yes' },
            { v: 'no', l: 'No' },
          ].map((o) => (
            <label key={o.v} className="cursor-pointer">
              <input type="radio" name="would_take_again" value={o.v} className="peer sr-only" required />
              <span className="flex items-center justify-center gap-2 rounded-[3px] border-2 border-navy-900/20 py-2.5 text-sm font-semibold text-navy-700 transition-colors peer-checked:border-navy-800 peer-checked:bg-navy-800 peer-checked:text-paper peer-focus-visible:ring-2 peer-focus-visible:ring-gold-400 dark:border-navy-600/70 dark:text-navy-100 dark:peer-checked:border-paper dark:peer-checked:bg-paper dark:peer-checked:text-navy-950">
                {o.l}
              </span>
            </label>
          ))}
        </div>
      </Section>

      <Section n={4} title="Anything future students should know?" note="Optional">
        <textarea
          id="comment"
          name="comment"
          rows={5}
          maxLength={MAX_COMMENT_LENGTH}
          className="input resize-y text-[15px] leading-relaxed"
          placeholder="How were office hours? Feedback? Grading? Any tips for getting the most out of this TA?"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-label="Comment"
        />
        <div className="mt-1 flex items-start justify-between gap-3 text-xs">
          <div className="text-alert-600 dark:text-alert-400">
            {moderation.issues.map((i) => (
              <p key={i}>{i}</p>
            ))}
          </div>
          <span className={`shrink-0 font-mono ${comment.length > MAX_COMMENT_LENGTH - 50 ? 'text-alert-600' : 'text-navy-400'}`}>
            {comment.length}/{MAX_COMMENT_LENGTH}
          </span>
        </div>
      </Section>

      <div className="space-y-3 p-5 sm:p-6">
        {state?.error && (
          <p role="alert" className="border border-alert-600/40 bg-alert-500/[0.07] px-3 py-2 text-sm text-alert-700 dark:text-alert-300">
            {state.error}
          </p>
        )}
        <SubmitButton disabled={!moderation.ok || Boolean(duplicate)} />
        <p className="text-center text-xs text-navy-500 dark:text-navy-200">
          Posted anonymously. Up to 5 reviews a day. Reviews that break the guidelines get removed.
        </p>
      </div>
    </form>
  );
}

function Section({ n, title, note, children }: { n: number; title: string; note?: string; children: React.ReactNode }) {
  return (
    <fieldset className="p-5 sm:p-6">
      <legend className="sr-only">{title}</legend>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-serif text-xl font-bold text-navy-900 dark:text-paper">
          <span className="mr-2 font-mono text-base font-semibold text-gold-600 dark:text-gold-400">{n}.</span>
          {title}
        </h2>
        {note && <span className="caption normal-case tracking-normal">{note}</span>}
      </div>
      {children}
    </fieldset>
  );
}

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-gold w-full py-3 text-base" disabled={disabled || pending}>
      {pending ? 'Turning it in…' : 'Turn in review'}
    </button>
  );
}
