/**
 * Letter grades from 1–5 star averages.
 * Whole stars land on whole letters: 5★ = A, 4★ = B, 3★ = C, 2★ = D, 1★ = F.
 * Pluses and minuses cover the averages in between.
 */
export const GRADE_SCALE = [
  { letter: 'A', min: 4.7, max: 5.0 },
  { letter: 'A−', min: 4.4, max: 4.69 },
  { letter: 'B+', min: 4.1, max: 4.39 },
  { letter: 'B', min: 3.8, max: 4.09 },
  { letter: 'B−', min: 3.5, max: 3.79 },
  { letter: 'C+', min: 3.2, max: 3.49 },
  { letter: 'C', min: 2.8, max: 3.19 },
  { letter: 'C−', min: 2.5, max: 2.79 },
  { letter: 'D+', min: 2.2, max: 2.49 },
  { letter: 'D', min: 1.8, max: 2.19 },
  { letter: 'F', min: 1.0, max: 1.79 },
] as const;

export function letterGrade(avg: number | null | undefined): string | null {
  if (avg == null) return null;
  const v = Math.round(Number(avg) * 100) / 100;
  return (GRADE_SCALE.find((g) => v >= g.min) ?? GRADE_SCALE[GRADE_SCALE.length - 1]).letter;
}

/** Plain-English meaning of each whole-star rating, used in the review form. */
export const STAR_MEANINGS: Record<number, { letter: string; label: string }> = {
  5: { letter: 'A', label: 'Excellent' },
  4: { letter: 'B', label: 'Good' },
  3: { letter: 'C', label: 'Okay' },
  2: { letter: 'D', label: 'Weak' },
  1: { letter: 'F', label: 'Poor' },
};

/** Tailwind text color for a grade: red pen for everything, darker for low marks. */
export function gradeTone(letter: string | null) {
  if (!letter) return 'text-slate-400';
  return letter.startsWith('D') || letter === 'F' ? 'text-pen-700 dark:text-pen-300' : 'text-pen-600 dark:text-pen-400';
}
