'use client';

import { useMemo, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import StarInput from '@/components/StarInput';
import { submitReview } from '@/app/actions';
import { CATEGORIES, MAX_COMMENT_LENGTH, semesterOptions } from '@/lib/constants';
import { moderateComment } from '@/lib/moderation';

type TAOption = { id: string; name: string; department: string; courses: { id: string; code: string; name: string }[] };

export default function ReviewForm({ tas, initialTaId, alreadyReviewed }: { tas: TAOption[]; initialTaId: string; alreadyReviewed: string[] }) {
  const [state, action] = useFormState(submitReview, null);
  const [taId, setTaId] = useState(tas.some((t) => t.id === initialTaId) ? initialTaId : '');
  const [courseId, setCourseId] = useState('');
  const [comment, setComment] = useState('');
  const [taFilter, setTaFilter] = useState('');

  const ta = tas.find((t) => t.id === taId);
  const semesters = useMemo(() => semesterOptions(), []);
  const moderation = useMemo(() => moderateComment(comment), [comment]);
  const duplicate = taId && courseId && alreadyReviewed.includes(`${taId}:${courseId}`);

  const filteredTAs = taFilter
    ? tas.filter((t) => `${t.name} ${t.department} ${t.courses.map((c) => c.code).join(' ')}`.toLowerCase().includes(taFilter.toLowerCase()))
    : tas;

  return (
    <form action={action} className="card space-y-6 p-5 sm:p-6">
      {/* TA */}
      <div>
        <label className="label" htmlFor="ta_id">TA</label>
        <input
          className="input mb-2"
          placeholder="Filter TAs by name, department, or course…"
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
      </div>

      {/* Course + semester */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="course_id">Course</label>
          <select id="course_id" name="course_id" className="input" value={courseId} onChange={(e) => setCourseId(e.target.value)} required disabled={!ta}>
            <option value="">{ta ? 'Select a course…' : 'Select a TA first'}</option>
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
      {duplicate && (
        <p className="-mt-3 text-sm text-red-600 dark:text-red-400">You’ve already reviewed this TA for this course.</p>
      )}

      {/* Ratings */}
      <div className="space-y-4 rounded-xl bg-slate-50 p-4 dark:bg-navy-950/60">
        {CATEGORIES.map((c) => (
          <StarInput key={c.key} name={c.key} label={c.label} hint={c.hint} />
        ))}
      </div>

      {/* Would take again */}
      <fieldset>
        <legend className="label">Would you take this TA again?</legend>
        <div className="grid grid-cols-2 gap-3">
          {[
            { v: 'yes', l: 'Yes' },
            { v: 'no', l: 'No' },
          ].map((o) => (
            <label key={o.v} className="cursor-pointer">
              <input type="radio" name="would_take_again" value={o.v} className="peer sr-only" required />
              <span className="flex items-center justify-center rounded-xl border-2 border-slate-200 py-3 text-sm font-semibold text-slate-600 transition peer-checked:border-gold-400 peer-checked:bg-gold-50 peer-checked:text-navy-900 peer-focus-visible:ring-2 peer-focus-visible:ring-gold-400 dark:border-navy-700 dark:text-slate-300 dark:peer-checked:bg-gold-400/10 dark:peer-checked:text-gold-200">
                {o.l}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Comment */}
      <div>
        <label className="label" htmlFor="comment">
          Comment <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          id="comment"
          name="comment"
          rows={5}
          maxLength={MAX_COMMENT_LENGTH}
          className="input resize-y"
          placeholder="What should future students expect? Office hours, explanations, feedback, grading, tips for getting the most out of this TA…"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <div className="mt-1 flex items-start justify-between gap-3 text-xs">
          <div className="text-red-600 dark:text-red-400">
            {moderation.issues.map((i) => (
              <p key={i}>{i}</p>
            ))}
          </div>
          <span className={`shrink-0 tabular-nums ${comment.length > MAX_COMMENT_LENGTH - 50 ? 'text-gold-600' : 'text-slate-400'}`}>
            {comment.length}/{MAX_COMMENT_LENGTH}
          </span>
        </div>
      </div>

      {state?.error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-300">
          {state.error}
        </div>
      )}

      <SubmitButton disabled={!moderation.ok || Boolean(duplicate)} />
      <p className="text-center text-xs text-slate-400">Max 5 reviews per day. Reviews that break the guidelines may be removed.</p>
    </form>
  );
}

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary w-full py-3 text-base" disabled={disabled || pending}>
      {pending ? 'Posting…' : 'Post anonymous review'}
    </button>
  );
}
