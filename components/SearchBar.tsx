'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function SearchBar({ initial = '', size = 'md' }: { initial?: string; size?: 'md' | 'lg' }) {
  const [q, setQ] = useState(initial);
  const router = useRouter();
  const big = size === 'lg';

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/search${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
      }}
      className="relative w-full"
    >
      <svg
        className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400`}
        width={big ? 22 : 18}
        height={big ? 22 : 18}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        type="search"
        aria-label="Search TAs"
        placeholder="Search by TA name, course code (CS 2201), or department"
        className={`w-full rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-gold-400 focus:outline-none focus:ring-4 focus:ring-gold-400/30 dark:border-navy-700 dark:bg-navy-900 dark:text-white ${
          big ? 'py-4 pl-12 pr-28 text-base sm:text-lg' : 'py-2.5 pl-11 pr-24 text-sm'
        }`}
      />
      <button type="submit" className={`btn-gold absolute right-2 top-1/2 -translate-y-1/2 ${big ? 'px-5 py-2.5' : 'px-3 py-1.5'}`}>
        Search
      </button>
    </form>
  );
}
