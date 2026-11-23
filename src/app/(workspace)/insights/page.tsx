import Link from 'next/link';
import { ArrowRight, Award, CalendarCheck, Dumbbell, TrendingUp } from 'lucide-react';
import { analyzeTraining } from '@/features/analytics/metrics';
import { loadTrainingWindow } from '@/features/analytics/queries';
import { TrainingCharts } from '@/features/analytics/training-charts';

export const dynamic = 'force-dynamic';
export default async function InsightsPage() {
  const { rows, today, errorMessage } = await loadTrainingWindow();
  const summary = analyzeTraining(rows, today);
  const metrics = [
    { label: 'Workouts (8 weeks)', value: summary.workouts8Weeks.toLocaleString('en-PH'), icon: Dumbbell },
    { label: 'Volume (8 weeks)', value: `${Math.round(summary.totalVolume8Weeks).toLocaleString('en-PH')} kg`, icon: TrendingUp },
    { label: 'Training days (30 days)', value: summary.trainingDays30.toLocaleString('en-PH'), icon: CalendarCheck },
  ];
  return <div className="space-y-7">
    <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">Performance review</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Training insights<span className="text-primary">.</span></h1><p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">Trends and exercise performance pulled from your completed sessions. No estimated or sample workouts.</p></div><Link href="/workouts/new" className="inline-flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-semibold text-primary hover:bg-primary/15">Log another session <ArrowRight className="size-4"/></Link></div>
    {errorMessage && <div role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-200">Unable to load all workout records: {errorMessage}</div>}
    <div className="grid gap-4 sm:grid-cols-3">{metrics.map(({label,value,icon:Icon})=><div key={label} className="glass-panel rounded-2xl p-5 sm:p-6"><div className="flex items-start justify-between"><p className="text-sm text-muted-foreground">{label}</p><Icon className="size-5 text-primary"/></div><p className="mt-5 text-3xl font-extrabold text-white">{errorMessage?'—':value}</p></div>)}</div>
    <TrainingCharts weeks={summary.weeks}/>
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="glass-panel rounded-3xl p-5 sm:p-7"><p className="eyebrow">Last 14 days</p><h2 className="mt-2 text-xl font-semibold text-white">Daily training activity</h2><p className="mt-2 text-sm text-muted-foreground">Completed workout sessions per day, including rest days.</p>
        <div className="mt-7 grid grid-cols-7 gap-2">{summary.days.map((day,i)=><div key={day.date} className="min-w-0 text-center" title={`${day.date}: ${day.workouts} workouts, ${Math.round(day.volume)} kg volume`}><div aria-label={`${day.label}: ${day.workouts} completed workouts`} className={`flex h-12 items-center justify-center rounded-lg border text-sm font-semibold ${day.workouts>0?'border-primary/25 bg-primary/15 text-primary':'border-white/10 bg-[#101e15]/60 text-[#66748a]'}`}>{day.workouts || '·'}</div><p className="mt-2 truncate text-[10px] text-muted-foreground">{i%2===0?day.label.slice(0,3)+day.label.slice(-2):''}</p></div>)}</div>
        <p className="mt-4 text-xs text-muted-foreground">Each square shows the number of sessions, not estimated activity. Days without a logged workout are shown as empty.</p>
      </section>
      <section className="glass-panel rounded-3xl p-5 sm:p-7"><div className="flex items-center gap-3"><Award className="size-5 text-primary"/><div><p className="eyebrow">Exercise performance</p><h2 className="mt-2 text-xl font-semibold text-white">Most trained exercises</h2></div></div><p className="mt-3 text-sm text-muted-foreground">Heaviest recorded weight and completed volume over the last 8 weeks. These are not all-time personal records.</p>
        {summary.exerciseHighlights.length ? <div className="mt-6 space-y-2">{summary.exerciseHighlights.map(item=><div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[.07] bg-white/[.02] px-4 py-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-white">{item.name}</p><p className="mt-1 text-xs text-muted-foreground">{item.sessions} entries · {item.sets} completed sets</p></div><div className="text-right"><p className="text-sm font-semibold text-primary">{item.topWeight > 0 ? `${item.topWeight.toLocaleString('en-PH')} kg` : 'Bodyweight'}</p><p className="mt-1 text-xs text-muted-foreground">{Math.round(item.totalVolume).toLocaleString('en-PH')} kg volume</p></div></div>)}</div>:
        <div className="mt-6 flex h-40 items-center justify-center rounded-xl border border-dashed border-white/10 text-sm text-muted-foreground">Log workouts to see exercise performance.</div>}
      </section>
    </div>
    <p className="text-xs leading-6 text-muted-foreground">All dates are interpreted in Asia/Manila. Periods are based on eight ISO calendar weeks ending today, with future-dated workouts excluded. For all-time personal records and exercise progression, open Exercise Progress. For custom date ranges and CSV exports, open Reports.</p>
  </div>;
}
