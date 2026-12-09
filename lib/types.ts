export type TASummary = {
  id: string;
  name: string;
  department: string;
  created_at: string;
  course_codes: string[];
  course_codes_text: string;
  course_ids: string[];
  review_count: number;
  avg_overall: number | null;
  avg_clarity: number | null;
  avg_helpfulness: number | null;
  avg_grading_fairness: number | null;
  avg_approachability: number | null;
  would_take_again_pct: number | null;
  last_reviewed_at: string | null;
};

export type PublicReview = {
  id: string;
  ta_id: string;
  course_id: string;
  course_code: string;
  semester: string;
  clarity: number;
  helpfulness: number;
  grading_fairness: number;
  approachability: number;
  overall: number;
  would_take_again: boolean;
  comment: string | null;
  created_at: string;
  helpful_count: number;
  not_helpful_count: number;
};

export type RecentReview = {
  id: string;
  ta_id: string;
  ta_name: string;
  department: string;
  course_code: string;
  overall: number;
  comment: string | null;
  created_at: string;
};

export type ActionResult = { ok: boolean; error?: string; message?: string };
