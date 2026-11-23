import { NextResponse } from 'next/server';
import { hasSupabaseConfig } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

// Never expose the student's bearer JWT to browser JavaScript here.
export async function forwardToNetworkApi(endpoint: 'account' | 'exercises') {
  const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
  if (!hasSupabaseConfig()) return NextResponse.json({ error: 'Supabase not configured' }, { status: 503, headers });
  try {
    const supabase = await createClient();
    const { data: claims, error: claimsError } = await supabase.auth.getClaims();
    if (claimsError || !claims?.claims?.sub) return NextResponse.json({ error: 'Sign in required' }, { status: 401, headers });
    const { data: session } = await supabase.auth.getSession();
    const token = session.session?.access_token;
    if (!token) return NextResponse.json({ error: 'Session token unavailable' }, { status: 401, headers });
    const origin = (process.env.NETWORK_API_ORIGIN || 'http://127.0.0.1:4100').replace(/\/$/, '');
    const response = await fetch(`${origin}/api/nt/${endpoint}`, {
      method: 'GET', headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    const json = await response.json();
    return NextResponse.json(json, { status: response.status, headers });
  } catch { return NextResponse.json({ error: 'Express or Supabase service unavailable' }, { status: 503, headers }); }
}
