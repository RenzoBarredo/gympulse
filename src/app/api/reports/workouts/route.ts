import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasSupabaseConfig } from '@/lib/supabase/config';
import { manilaToday } from '@/features/analytics/metrics';
import { parseReportRange, createWorkoutCsv } from '@/features/analytics/reports';
import { listUserWorkouts } from '@/features/workouts/queries';

export async function GET(request: Request) {
  if (!hasSupabaseConfig()) return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  const url = new URL(request.url);
  const parsed = parseReportRange(url.searchParams.get('from'),url.searchParams.get('to'),manilaToday());
  if (!parsed.range) return NextResponse.json({ error: parsed.error }, { status: 400 });
  try {
    const rows = await listUserWorkouts(supabase,data.claims.sub,{from:parsed.range.from,to:parsed.range.to});
    const csv = createWorkoutCsv(rows,parsed.range);
    return new Response(csv, { status: 200, headers: {
      'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="gympulse-workouts-${parsed.range.from}-to-${parsed.range.to}.csv"`,
      'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
    }});
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Could not generate export' }, { status: 500 });
  }
}
