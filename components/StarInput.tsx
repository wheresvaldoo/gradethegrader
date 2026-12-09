'use client';

import { useState } from 'react';
import { StarSvg } from './Stars';

const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

export default function StarInput({ name, label, hint }: { name: string; label: string; hint?: string }) {
  const [value, setValue] = useState(0);
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <fieldset className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
      <legend className="sr-only">{label}</legend>
      <div>
        <div className="text-sm font-medium text-slate-800 dark:text-slate-200">{label}</div>
        {hint && <div className="text-xs text-slate-500 dark:text-slate-400">{hint}</div>}
      </div>
      <div className="flex items-center gap-2">
        <div className="flex" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label={label}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              type="button"
              key={n}
              role="radio"
              aria-checked={value === n}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              onClick={() => setValue(n)}
              onMouseEnter={() => setHover(n)}
              className="p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 rounded"
            >
              <StarSvg size={30} className={n <= shown ? 'text-gold-400' : 'text-slate-300 dark:text-navy-700'} />
            </button>
          ))}
        </div>
        <span className="w-20 text-xs text-slate-500 dark:text-slate-400">{LABELS[shown]}</span>
      </div>
      <input type="hidden" name={name} value={value || ''} />
    </fieldset>
  );
}
