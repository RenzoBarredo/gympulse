import { NextResponse } from 'next/server';
import { hasSupabaseConfig } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
/** A signed-out browser cannot query private tables. Do not report that as a database outage. */
export async function GET() {
  if (!hasSupabaseConfig()) {
    return NextResponse.json({ web: 'ok', configuration: 'missing', auth: 'not_checked', database: 'not_checked' }, { status: 503, headers });
  }
  try {
    const supabase = await createClient();
    const { data: identity, error: authError } = await supabase.auth.getClaims();
    if (authError || !identity?.claims?.sub) {
      return NextResponse.json({ web: 'ok', configuration: 'present', auth: 'sign_in_required', database: 'not_checked' }, { headers });
    }
    const [{ error: exercisesError }, { error: profilesError }, { error: statsError }] = await Promise.all([
      supabase.from('exercises').select('id').limit(1),
      supabase.from('profiles').select('id').eq('id', identity.claims.sub).limit(1),
      supabase.rpc('my_workout_stats'),
    ]);
    const ready = !exercisesError && !profilesError && !statsError;
    return NextResponse.json({ web: 'ok', configuration: 'present', auth: 'authenticated', database: ready ? 'reachable' : 'query_failed', schema: ready ? 'ready' : 'check_migrations_or_permissions' }, { status: ready ? 200 : 503, headers });
  } catch {
    return NextResponse.json({ web: 'ok', configuration: 'present', auth: 'unknown', database: 'unreachable' }, { status: 503, headers });
  }
}
