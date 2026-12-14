'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import Link from 'next/link';
import { submitTA } from '@/app/actions';
import { ensureGuest } from '@/lib/supabase/guest';

export default function AddTAForm({ departments, courses }: { departments: string[]; courses: { code: string; name: string }[] }) {
  const [state, action] = useFormState(submitTA, null);
  const formRef = useRef<HTMLFormElement>(null);
  const [guestError, setGuestError] = useState<string | null>(null);
  useEffect(() => {
    ensureGuest().then(setGuestError);
  }, []);
  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="card space-y-5 p-5 sm:p-6">
      {guestError && <p role="alert" className="text-sm text-alert-600 dark:text-alert-300">{guestError}</p>}
      <div>
        <label className="label" htmlFor="name">TA full name</label>
        <input id="name" name="name" className="input" required minLength={2} maxLength={100} placeholder="e.g. Alex Johnson" />
      </div>
      <div>
        <label className="label" htmlFor="department">Department</label>
        <input id="department" name="department" className="input" required list="dept-list" placeholder="e.g. Computer Science" />
        <datalist id="dept-list">
          {departments.map((d) => (
            <option key={d} value={d} />
          ))}
        </datalist>
      </div>
      <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
        <div>
          <label className="label" htmlFor="course_code">Course code</label>
          <input id="course_code" name="course_code" className="input uppercase" required list="course-list" placeholder="CS 2201" pattern="[A-Za-z]{2,5}\s*\d{4}[A-Za-z]?" title='Like "CS 2201"' />
          <datalist id="course-list">
            {courses.map((c) => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </datalist>
        </div>
        <div>
          <label className="label" htmlFor="course_name">
            Course name <span className="font-normal text-navy-400">(if new)</span>
          </label>
          <input id="course_name" name="course_name" className="input" maxLength={120} placeholder="Program Design and Data Structures" />
        </div>
      </div>

      {state?.error && (
        <div role="alert" className="rounded-[3px] border border-alert-500/40 bg-alert-500/[0.07] px-4 py-3 text-sm text-alert-700 dark:border-alert-400/40 dark:bg-alert-400/10 dark:text-alert-300">
          {state.error}
        </div>
      )}
      {state?.ok && (
        <div role="status" className="rounded-[3px] border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-800 dark:border-green-700 dark:bg-green-900/30 dark:text-green-200">
          {state.message} <Link href="/search" className="link">Back to search</Link>
        </div>
      )}

      <Submit />
    </form>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button className="btn-gold w-full py-3" disabled={pending}>
      {pending ? 'Submitting…' : 'Submit for approval'}
    </button>
  );
}
