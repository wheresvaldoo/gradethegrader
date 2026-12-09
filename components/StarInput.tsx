'use client';

import { useState } from 'react';
import { StarSvg } from './Stars';
import { STAR_MEANINGS } from '@/lib/grades';

export default function StarInput({ name, label, hint }: { name: string; label: string; hint?: string }) {
  const [value, setValue] = useState(0);
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  const meaning = STAR_MEANINGS[shown];

  return (
    <fieldset className="grid grid-cols-1 items-center gap-1 border-b border-dashed border-navy-900/15 py-3 last:border-0 sm:grid-cols-[1fr_auto] dark:border-paper/10">
      <legend className="sr-only">{label}</legend>
      <div>
        <div className="font-semibold text-navy-900 dark:text-paper">{label}</div>
        {hint && <div className="text-xs text-navy-500 dark:text-navy-200">{hint}</div>}
      </div>
      <div className="flex items-center gap-3">
        <div className="flex" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label={label}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              type="button"
              key={n}
              role="radio"
              aria-checked={value === n}
              aria-label={`${n} star${n > 1 ? 's' : ''} (${STAR_MEANINGS[n].letter}, ${STAR_MEANINGS[n].label})`}
              onClick={() => setValue(n)}
              onMouseEnter={() => setHover(n)}
              className="rounded p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
            >
              <StarSvg size={30} className={n <= shown ? 'text-gold-500 dark:text-gold-400' : 'text-navy-900/15 dark:text-paper/15'} />
            </button>
          ))}
        </div>
        {/* Live letter-grade equivalent, written in red pen */}
        <span className="flex w-24 items-baseline gap-1.5" aria-live="polite">
          {meaning ? (
            <>
              <span className="font-pen text-3xl font-bold leading-none text-pen-600 dark:text-pen-400">{meaning.letter}</span>
              <span className="text-xs text-navy-500 dark:text-navy-200">{meaning.label}</span>
            </>
          ) : (
            <span className="caption normal-case tracking-normal">not rated</span>
          )}
        </span>
      </div>
      <input type="hidden" name={name} value={value || ''} />
    </fieldset>
  );
}
