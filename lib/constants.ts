export const MIN_REVIEWS_FOR_AVERAGE = 3;
export const MAX_COMMENT_LENGTH = 500;
export const ALLOWED_EMAIL_DOMAIN = 'vanderbilt.edu';

export const CATEGORIES = [
  { key: 'clarity', avgKey: 'avg_clarity', label: 'Clarity', hint: 'Explains concepts clearly' },
  { key: 'helpfulness', avgKey: 'avg_helpfulness', label: 'Helpfulness', hint: 'Useful office hours, feedback, answers' },
  { key: 'grading_fairness', avgKey: 'avg_grading_fairness', label: 'Grading Fairness', hint: 'Consistent, transparent grading' },
  { key: 'approachability', avgKey: 'avg_approachability', label: 'Approachability', hint: 'Easy to ask questions' },
] as const;

export type CategoryKey = (typeof CATEGORIES)[number]['key'];

export const REPORT_REASONS = [
  { value: 'personal_attack', label: 'Personal attack' },
  { value: 'inappropriate', label: 'Inappropriate' },
  { value: 'spam', label: 'Spam' },
  { value: 'other', label: 'Other' },
] as const;

export const REVIEW_SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'highest', label: 'Highest rated' },
  { value: 'lowest', label: 'Lowest rated' },
  { value: 'helpful', label: 'Most helpful' },
] as const;

/** Most recent semesters first, e.g. ["Fall 2026", "Summer 2026", "Spring 2026", ...] */
export function semesterOptions(now = new Date(), years = 4): string[] {
  const out: string[] = [];
  const y = now.getFullYear();
  const m = now.getMonth(); // 0-11
  const current = m >= 7 ? 2 : m >= 4 ? 1 : 0; // 0 Spring, 1 Summer, 2 Fall
  const terms = ['Spring', 'Summer', 'Fall'];
  for (let year = y, t = current; out.length < years * 3; t--) {
    if (t < 0) {
      t = 2;
      year--;
    }
    out.push(`${terms[t]} ${year}`);
  }
  return out;
}

export function isAllowedEmail(email: string) {
  return new RegExp(`^[^@\\s]+@${ALLOWED_EMAIL_DOMAIN.replace('.', '\\.')}$`, 'i').test(email.trim());
}
