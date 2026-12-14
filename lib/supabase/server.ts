import { createServerClient, type CookieOptions } from '@supabase/ssr';

type CookieToSet = { name: string; value: string; options: CookieOptions };
import { cookies } from 'next/headers';

export function createClient() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Called from a Server Component: middleware refreshes the session instead.
          }
        },
      },
    },
  );
}

/** Current session (a guest or a moderator's account) plus role and whether it may post. */
export async function getSessionInfo() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, isAdmin: false, isVerified: false, isGuest: false };
  const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).maybeSingle();
  return {
    supabase,
    user,
    isAdmin: profile?.role === 'admin',
    // Guests (anonymous sessions) may post; email accounts (moderators) must be confirmed.
    isVerified: Boolean(user.is_anonymous || user.email_confirmed_at),
    isGuest: Boolean(user.is_anonymous),
  };
}
