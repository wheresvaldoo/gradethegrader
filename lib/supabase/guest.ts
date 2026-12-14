import { createClient } from './client';

/**
 * Makes sure this browser has a session before posting, without asking for an account.
 * Supabase's anonymous sign-in gives the browser an invisible guest ID (no email, no password);
 * the database's per-person rules (one review per TA per course, 5 a day) apply to that ID.
 * Runs in the browser so Supabase's per-IP sign-in limit sees each visitor, not our server.
 * Returns an error message, or null when ready.
 */
export async function ensureGuest(): Promise<string | null> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (session) return null;
  const { error } = await supabase.auth.signInAnonymously();
  if (error) return 'Posting is unavailable right now. Please try again in a few minutes.';
  return null;
}
