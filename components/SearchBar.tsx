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
      className="flex w-full items-stretch"
    >
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        type="search"
        aria-label="Look up your TA"
        placeholder="TA name, course (CS 2201), or dept."
        className={`min-w-0 flex-1 rounded-l-[3px] border-2 border-r-0 border-navy-800 bg-white text-navy-900 placeholder:text-navy-400 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-gold-400 dark:border-paper/70 dark:bg-navy-900 dark:text-paper ${
          big ? 'px-4 py-3.5 text-base sm:text-lg' : 'px-3 py-2 text-sm'
        }`}
      />
      <button
        type="submit"
        className={`rounded-r-[3px] border-2 border-navy-800 bg-navy-800 font-semibold text-paper hover:bg-navy-700 dark:border-paper/70 dark:bg-paper dark:text-navy-950 ${
          big ? 'px-6 text-base' : 'px-4 text-sm'
        }`}
      >
        Look up
      </button>
    </form>
  );
}
