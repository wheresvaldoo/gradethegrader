'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Slash from './Slash';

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
        placeholder="Name or course"
        className={`min-w-0 flex-1 border border-r-0 border-navy-900 bg-white text-navy-900 placeholder:text-navy-400 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-gold-400 dark:border-paper/80 dark:bg-navy-950 dark:text-paper dark:placeholder:text-navy-300 ${
          big ? 'px-3 py-3.5 text-base sm:px-4 sm:text-lg' : 'px-3 py-2 text-sm'
        }`}
      />
      <button
        type="submit"
        className={`inline-flex items-center gap-3 border border-gold-400 bg-gold-400 font-serif font-bold uppercase tracking-[0.06em] text-navy-950 hover:bg-gold-300 ${
          big ? 'px-4 text-lg sm:px-6' : 'px-4 text-[15px]'
        }`}
      >
        Look up <Slash className={big ? 'h-4 w-4' : 'h-3 w-3'} />
      </button>
    </form>
  );
}
