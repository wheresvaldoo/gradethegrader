'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getSessionInfo } from '@/lib/supabase/server';
import { moderateComment } from '@/lib/moderation';
import { CATEGORIES, MAX_COMMENT_LENGTH, REPORT_REASONS } from '@/lib/constants';
import type { ActionResult } from '@/lib/types';

function friendlyDbError(err: { code?: string; message: string }) {
  if (err.code === '23505') return 'You’ve already reviewed this TA for this course.';
  if (err.code === '42501' || /row-level security/i.test(err.message))
    return 'Your session expired. Refresh the page and try again.';
  // Messages raised by our own triggers/functions are already user-facing.
  if (err.code === 'P0001') return err.message;
  return 'Something went wrong. Please try again.';
}

// Every visitor posts as a guest; the browser starts the guest session (see lib/supabase/guest.ts)
// before calling these actions, so a missing session means it expired or never started.
async function requireVerifiedUser() {
  const info = await getSessionInfo();
  if (!info.user || !info.isVerified) return { ...info, error: 'Your session expired. Refresh the page and try again.' };
  return { ...info, error: null };
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------
export async function submitReview(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const { supabase, user, error } = await requireVerifiedUser();
  if (error || !user) return { ok: false, error: error ?? 'Refresh the page and try again.' };

  // Hidden field people never see; bots that fill every field get turned away.
  if (String(formData.get('website') ?? '')) return { ok: false, error: 'Something went wrong. Please try again.' };

  const taId = String(formData.get('ta_id') ?? '');
  const courseId = String(formData.get('course_id') ?? '');
  const semester = String(formData.get('semester') ?? '');
  const wouldTakeAgain = formData.get('would_take_again');
  const comment = String(formData.get('comment') ?? '').trim();

  if (!taId || !courseId) return { ok: false, error: 'Select a TA and a course.' };
  if (!/^(Spring|Summer|Fall) \d{4}$/.test(semester)) return { ok: false, error: 'Select a semester.' };
  if (wouldTakeAgain !== 'yes' && wouldTakeAgain !== 'no')
    return { ok: false, error: 'Answer “Would take again?”.' };

  const ratings: Record<string, number> = {};
  for (const c of CATEGORIES) {
    const v = Number(formData.get(c.key));
    if (!Number.isInteger(v) || v < 1 || v > 5) return { ok: false, error: `Rate ${c.label} from 1 to 5 stars.` };
    ratings[c.key] = v;
  }

  if (comment.length > MAX_COMMENT_LENGTH)
    return { ok: false, error: `Comments are limited to ${MAX_COMMENT_LENGTH} characters.` };
  const mod = moderateComment(comment);
  if (!mod.ok) return { ok: false, error: mod.issues.join(' ') };

  const { error: dbError } = await supabase.from('reviews').insert({
    ta_id: taId,
    course_id: courseId,
    user_id: user.id,
    semester,
    ...ratings,
    would_take_again: wouldTakeAgain === 'yes',
    comment: comment || null,
  });
  if (dbError) return { ok: false, error: friendlyDbError(dbError) };

  revalidatePath('/');
  revalidatePath(`/ta/${taId}`);
  redirect(`/ta/${taId}?posted=1`);
}

export async function voteReview(reviewId: string, helpful: boolean): Promise<ActionResult> {
  const { supabase, user, error } = await requireVerifiedUser();
  if (error || !user) return { ok: false, error: error ?? 'Refresh the page and try again.' };

  const { data: existing } = await supabase
    .from('review_votes')
    .select('helpful')
    .eq('review_id', reviewId)
    .eq('user_id', user.id)
    .maybeSingle();

  let dbError;
  if (existing && existing.helpful === helpful) {
    // Clicking the same button again removes the vote.
    ({ error: dbError } = await supabase.from('review_votes').delete().eq('review_id', reviewId).eq('user_id', user.id));
  } else if (existing) {
    ({ error: dbError } = await supabase
      .from('review_votes')
      .update({ helpful })
      .eq('review_id', reviewId)
      .eq('user_id', user.id));
  } else {
    ({ error: dbError } = await supabase.from('review_votes').insert({ review_id: reviewId, user_id: user.id, helpful }));
  }
  if (dbError) {
    if (/row-level security/i.test(dbError.message)) return { ok: false, error: 'You can’t vote on your own review.' };
    return { ok: false, error: friendlyDbError(dbError) };
  }
  return { ok: true };
}

export async function reportReview(reviewId: string, reason: string, details: string): Promise<ActionResult> {
  const { supabase, user, error } = await requireVerifiedUser();
  if (error || !user) return { ok: false, error: error ?? 'Refresh the page and try again.' };
  if (!REPORT_REASONS.some((r) => r.value === reason)) return { ok: false, error: 'Choose a reason.' };

  const { error: dbError } = await supabase.from('reports').insert({
    review_id: reviewId,
    reporter_id: user.id,
    reason,
    details: details.trim().slice(0, 300) || null,
  });
  if (dbError?.code === '23505') return { ok: true, message: 'You already reported this review. Thanks!' };
  if (dbError) return { ok: false, error: friendlyDbError(dbError) };
  return { ok: true, message: 'Thanks. A moderator will take a look.' };
}

// ---------------------------------------------------------------------------
// Submit a new TA (goes to the admin approval queue)
// ---------------------------------------------------------------------------
export async function submitTA(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const { supabase, error } = await requireVerifiedUser();
  if (error) return { ok: false, error };

  const name = String(formData.get('name') ?? '').trim();
  const department = String(formData.get('department') ?? '').trim();
  const courseCode = String(formData.get('course_code') ?? '').trim();
  const courseName = String(formData.get('course_name') ?? '').trim();

  if (name.length < 2 || name.length > 100) return { ok: false, error: 'Enter the TA’s full name.' };
  if (department.length < 2) return { ok: false, error: 'Enter a department.' };
  if (!/^[A-Za-z]{2,5}\s*\d{4}[A-Za-z]?$/.test(courseCode))
    return { ok: false, error: 'Course code should look like “CS 2201”.' };
  if (!moderateComment(`${name} ${department} ${courseName}`).ok)
    return { ok: false, error: 'Please keep submissions appropriate.' };

  const normalizedCode = courseCode.toUpperCase().replace(/^([A-Z]+)\s*(\d)/, '$1 $2');
  const { error: dbError } = await supabase.rpc('submit_ta', {
    p_name: name,
    p_department: department,
    p_course_code: normalizedCode,
    p_course_name: courseName,
  });
  if (dbError) return { ok: false, error: friendlyDbError(dbError) };
  return { ok: true, message: `Thanks! ${name} has been sent to the moderators for approval.` };
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------
async function requireAdmin() {
  const info = await getSessionInfo();
  if (!info.isAdmin) throw new Error('Not authorized');
  return info.supabase;
}

export async function adminSetTAStatus(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get('id'));
  const status = String(formData.get('status'));
  if (!['approved', 'rejected'].includes(status)) return;
  await supabase.from('tas').update({ status }).eq('id', id);
  revalidatePath('/admin');
  revalidatePath('/');
}

export async function adminDeleteReview(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get('id'));
  const taId = String(formData.get('ta_id') ?? '');
  await supabase.from('reviews').delete().eq('id', id); // reports & votes cascade
  revalidatePath('/admin');
  revalidatePath('/');
  if (taId) revalidatePath(`/ta/${taId}`);
}

export async function adminDismissReports(formData: FormData) {
  const supabase = await requireAdmin();
  const reviewId = String(formData.get('review_id'));
  await supabase.from('reports').update({ status: 'dismissed' }).eq('review_id', reviewId).eq('status', 'open');
  revalidatePath('/admin');
}

export async function signOut() {
  const { supabase } = await getSessionInfo();
  await supabase.auth.signOut();
  redirect('/');
}
