'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function SearchBar({ initial = '', size = 'md' }: { initial?: string; size?: 'md' | 'lg' | 'cover' }) {
  const [q, setQ] = useState(initial);
  const router = useRouter();
  const big = size === 'lg';

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };

  // Written on the exam-book cover's Name line: the field is the underline, the answer is in handwriting.
  if (size === 'cover') {
    return (
      <form role="search" onSubmit={go} className="flex w-full items-end gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          type="search"
          aria-label="Look up your TA"
          placeholder="TA or course"
          className="w-0 min-w-0 flex-1 rounded-[2px] bg-transparent px-1 pb-1 pt-2 font-hand text-[19px] leading-tight text-navy-800 placeholder:text-navy-400/80 focus:bg-white/70 focus:outline-none sm:text-[30px] dark:text-paper dark:placeholder:text-navy-300 dark:focus:bg-navy-900"
        />
        <button type="submit" className="btn-gold mb-2 shrink-0 px-3 sm:px-5 sm:text-[16px]">
          Look up
        </button>
      </form>
    );
  }

  return (
    <form
      role="search"
      onSubmit={go}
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
        className={`inline-flex items-center gap-3 border border-gold-400 bg-gold-400 font-sans font-semibold text-navy-950 hover:bg-gold-300 ${
          big ? 'px-4 text-lg sm:px-6' : 'px-4 text-[15px]'
        }`}
      >
        Look up
      </button>
    </form>
  );
}
