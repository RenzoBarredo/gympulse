import { Download, Filter, CalendarCheck, Dumbbell, TrendingUp, Layers } from 'lucide-react';
import { requireUser } from '@/lib/supabase/auth';
import { listUserWorkouts } from '@/features/workouts/queries';
import { dateOrdinal, ordinalDate, manilaToday } from '@/features/analytics/metrics';
import { parseReportRange, buildReport } from '@/features/analytics/reports';
import { ReportChart } from '@/features/analytics/report-chart';

export const dynamic = 'force-dynamic';
export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ from?: string; to?: string }> }) {
  const { supabase, userId } = await requireUser();
  const today = manilaToday();
  const params = await searchParams;
  const from = params.from ?? ordinalDate(dateOrdinal(today)-29);
  const to = params.to ?? today;
  const parsed = parseReportRange(from,to,today);
  const range = parsed.range;
  let failure='';
  let report: ReturnType<typeof buildReport> | null = null;
  if (range) {
    try { report = buildReport(await listUserWorkouts(supabase,userId,{from:range.from,to:range.to,completed:true}),range); }
    catch (e) { failure = e instanceof Error ? e.message : 'Report data unavailable'; }
  }
  const metrics = report ? [
    {label:'Completed sessions',value:report.sessions.toLocaleString('en-PH'),Icon:Dumbbell},
    {label:'Weighted volume',value:`${Math.round(report.volume).toLocaleString('en-PH')} kg`,Icon:TrendingUp},
    {label:'Active training days',value:report.distinctDays.toLocaleString('en-PH'),Icon:CalendarCheck},
    {label:'Completed sets',value:report.completedSets.toLocaleString('en-PH'),Icon:Layers},
  ] : [];
  return <div className="space-y-7"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Personal performance reports</p><h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">Analytics & reports<span className="text-primary">.</span></h1><p className="mt-3 max-w-2xl text-sm text-muted-foreground">Select a date range to view real workout totals and export detailed set-by-set records.</p></div>{range && !failure && <a href={`/api/reports/workouts?from=${range.from}&to=${range.to}`} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-[#10200b]"><Download className="size-4"/> Download CSV</a>}</div>
    <form action="/reports" method="get" className="glass-panel flex flex-wrap items-end gap-4 rounded-3xl p-5 sm:p-6"><label className="flex-1 text-sm text-white">Start date<input className="form-input mt-2" type="date" name="from" required max={today} defaultValue={from}/></label><label className="flex-1 text-sm text-white">End date<input className="form-input mt-2" type="date" name="to" required max={today} defaultValue={to}/></label><button className="inline-flex items-center gap-2 rounded-xl border border-primary/25 bg-primary/10 px-5 py-3 text-sm font-semibold text-primary"><Filter className="size-4"/> Apply dates</button></form>
    {(parsed.error||failure)&&<div role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-300">{parsed.error||failure}</div>}
    {report&&<><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(({label,value,Icon})=><div key={label} className="glass-panel rounded-2xl p-5"><p className="flex justify-between text-xs text-muted-foreground">{label}<Icon className="size-4 text-primary"/></p><p className="mt-4 text-2xl font-extrabold text-white">{value}</p></div>)}</div><ReportChart weeks={report.weeks}/><p className="text-xs text-muted-foreground">{report.workoutConsistency}% of days in this range include a completed workout. CSV contains one row per recorded set (including incomplete sets); the summary uses completed sets only. Your export is accessible only while signed in.</p></>}
  </div>;
}
