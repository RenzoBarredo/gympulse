import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasSupabaseConfig } from '@/lib/supabase/config';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  if (!hasSupabaseConfig() || !code) return NextResponse.redirect(`${origin}/login?message=Invalid+sign-in+link`);
  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(`${origin}/login?message=Sign-in+link+expired`);
  return NextResponse.redirect(`${origin}/dashboard`);
}
