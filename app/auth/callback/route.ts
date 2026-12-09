import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';

/**
 * Handles links from Supabase emails (signup verification, password reset).
 * Supports both the PKCE `code` flow and `token_hash` links.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const nextParam = searchParams.get('next') ?? '/';
  const next = nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/';

  const supabase = createClient();
  let error: { message: string } | null = null;

  if (code) {
    ({ error } = await supabase.auth.exchangeCodeForSession(code));
  } else if (tokenHash && type) {
    ({ error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash }));
  } else {
    error = { message: 'Invalid verification link.' };
  }

  if (error) {
    // PKCE links opened in a different browser can't exchange the code, but the
    // email is still confirmed server-side; send them to log in.
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent('That link is invalid or expired. If you just verified, log in below.')}`);
  }
  return NextResponse.redirect(`${origin}${next === '/' ? '/?welcome=1' : next}`);
}
