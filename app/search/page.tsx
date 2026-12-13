import Link from 'next/link';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import SearchBar from '@/components/SearchBar';
import TACard, { TAList } from '@/components/TACard';
import FilterSelect from '@/components/FilterSelect';
import { sanitizeSearch } from '@/lib/format';
import type { TASummary } from '@/lib/types';

export const metadata: Metadata = { title: 'Look up a TA' };
export const dynamic = 'force-dynamic';

type SP = { q?: string; dept?: string; course?: string; sort?: string };

export default async function SearchPage({ searchParams }: { searchParams: SP }) {
  const supabase = createClient();
  const q = sanitizeSearch(searchParams.q ?? '');
  const dept = searchParams.dept ?? '';
  const course = searchParams.course ?? '';
  const sort = searchParams.sort === 'reviews' ? 'reviews' : searchParams.sort === 'name' ? 'name' : 'rating';

  let query = supabase.from('ta_summaries').select('*');

  if (q) {
    const terms = new Set([q]);
    // "cs2201" -> "CS 2201"
    const m = q.match(/^([a-z]{2,5})\s*(\d{3,4}[a-z]?)$/i);
    if (m) terms.add(`${m[1]} ${m[2]}`);
    const ors = [...terms].flatMap((t) => [`name.ilike.%${t}%`, `department.ilike.%${t}%`, `course_codes_text.ilike.%${t}%`]);
    query = query.or(ors.join(','));
  }
  if (dept) query = query.eq('department', dept);
  if (course) query = query.contains('course_codes', [course]);

  if (sort === 'reviews') {
    query = query.order('review_count', { ascending: false }).order('avg_overall', { ascending: false, nullsFirst: false });
  } else if (sort === 'name') {
    query = query.order('name');
  } else {
    query = query.order('avg_overall', { ascending: false, nullsFirst: false }).order('review_count', { ascending: false });
  }

  // Filter options come from approved TAs only.
  const [{ data, error }, { data: allTAs }] = await Promise.all([
    query.limit(100),
    supabase.from('ta_summaries').select('department, course_codes'),
  ]);
  const results = (data ?? []) as TASummary[];

  const departments = [...new Set((allTAs ?? []).map((t) => t.department as string))].sort();
  const courses = [...new Set((allTAs ?? []).flatMap((t) => t.course_codes as string[]))].sort();

  const base = { q: searchParams.q ?? '', dept, course, sort };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-1 font-serif text-3xl font-bold leading-tight tracking-[-0.01em] sm:text-4xl text-navy-900 dark:text-paper">The roster</h1>
        <p className="mb-5 text-sm text-navy-600 dark:text-navy-200">Every approved TA, graded by the students who had them.</p>
        <SearchBar initial={searchParams.q ?? ''} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <FilterSelect label="Department" param="dept" value={dept} params={base} options={departments} allLabel="All departments" />
        <FilterSelect label="Course" param="course" value={course} params={base} options={courses} allLabel="All courses" />
        <FilterSelect
          label="Sort by"
          param="sort"
          value={sort}
          params={base}
          options={[
            { value: 'rating', label: 'Highest rating' },
            { value: 'reviews', label: 'Most reviews' },
            { value: 'name', label: 'Name (A–Z)' },
          ]}
        />
      </div>

      <div className="flex items-center justify-between font-mono text-xs text-navy-500 dark:text-navy-200">
        <span>
          {results.length} TA{results.length === 1 ? '' : 's'}
          {searchParams.q ? <> matching “{searchParams.q}”</> : null}
        </span>
        {(searchParams.q || dept || course) && (
          <Link href="/search" className="link">
            Clear filters
          </Link>
        )}
      </div>

      {error && <p className="text-sm text-alert-600">Search failed: {error.message}</p>}

      {results.length ? (
        <TAList>
          {results.map((ta, i) => (
            <TACard key={ta.id} ta={ta} index={i} />
          ))}
        </TAList>
      ) : (
        <div className="module py-10 text-center">
          <p className="font-serif text-lg font-bold text-navy-900 dark:text-paper">No one by that name on the roster.</p>
          <p className="mt-1 text-sm text-navy-600 dark:text-navy-200">Check the spelling or try the course code. Still missing? Add them and a moderator will take a look.</p>
          <Link href="/ta/new" className="btn-gold mt-4">Add a TA</Link>
        </div>
      )}
    </div>
  );
}
