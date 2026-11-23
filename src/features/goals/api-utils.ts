import { NextResponse } from 'next/server';
import { hasSupabaseConfig } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';
import { wrongOrigin } from '@/features/security/request-policy';

export async function authenticatedRequest(request: Request) {
  if (!hasSupabaseConfig()) return { ok: false as const, response: NextResponse.json({ error: 'Supabase not configured' }, { status: 503 }) };
  if (wrongOrigin(request)) return { ok: false as const, response: NextResponse.json({ error: 'Invalid request origin' }, { status: 403 }) };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return { ok: false as const, response: NextResponse.json({ error: 'Sign in required' }, { status: 401 }) };
  return { ok: true as const, supabase, userId: data.claims.sub };
}
export async function getJson(request: Request): Promise<unknown> {
  try { return await request.json(); }
  catch { return null; }
}
