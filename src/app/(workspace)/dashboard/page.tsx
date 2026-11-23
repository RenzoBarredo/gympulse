import Link from 'next/link';
import { Activity, ArrowRight, ArrowUpRight, CalendarDays, CheckCircle2, Dumbbell, Flame, Plus, Target, Award, TrendingUp, ArrowRightCircle, Layers3, Zap } from 'lucide-react';
import { workoutSelect, displayDate, type WorkoutRow } from '@/features/workouts/types';
import { analyzeTraining, volumeOf } from '@/features/analytics/metrics';
import { loadTrainingWindow } from '@/features/analytics/queries';
import { TrainingCharts } from '@/features/analytics/training-charts';
import { listUserWorkouts } from '@/features/workouts/queries';
import { calculateGoal, type FitnessGoal } from '@/features/goals/calculations';
import { buildExerciseProgress } from '@/features/analytics/progression';
import { MotionProgress, MotionSurface, Reveal } from '@/components/ui/motion-system';
import { AthleteCardDeck, type AthleteCard } from '@/components/app/athlete-card-deck';

export const dynamic = 'force-dynamic';

const number = (value: number) => Math.round(value).toLocaleString('en-PH');
export default async function DashboardPage() {
  const { supabase, userId, rows, today, errorMessage } = await loadTrainingWindow();
  const [{ data: profile, error: profileError }, { data: summary, error: summaryError }, { data: recentData, error: recentError }] = await Promise.all([
    supabase.from('profiles').select('full_name').eq('id', userId).maybeSingle(),
    supabase.rpc('my_workout_stats'),
    supabase.from('workouts').select(workoutSelect).eq('user_id',userId).eq('status','completed').lte('workout_date',today).order('workout_date',{ascending:false}).limit(5),
  ]);
  const stats = (summary as unknown as Array<{total_workouts:number; weekly_workouts:number; training_volume:number}> | null)?.[0];
  const recent = (recentData ?? []) as unknown as WorkoutRow[];
  const analytics = analyzeTraining(rows,today);
  let fullHistory: WorkoutRow[] = [];
  let goalRecords: FitnessGoal[] = [];
  let progressFailure = '';
  try {
    const [history, goalResult] = await Promise.all([
      listUserWorkouts(supabase, userId, { completed: true }),
      supabase.from('fitness_goals').select('*,exercises(name)').eq('user_id', userId).order('created_at', { ascending: false }),
    ]);
    if (goalResult.error) throw new Error(goalResult.error.message);
    fullHistory = history;
    goalRecords = (goalResult.data ?? []) as unknown as FitnessGoal[];
  } catch (e) { progressFailure = e instanceof Error ? e.message : 'Goal and exercise history unavailable'; }
  const goalViews = goalRecords.map(g=>calculateGoal(g,fullHistory,today));
  const topRecords = buildExerciseProgress(fullHistory,today).sort((a,b)=>b.topWeight-a.topWeight).slice(0,3);
  const name = profile?.full_name?.trim().split(/\s+/)[0] || 'Athlete';
  const fatal = errorMessage || summaryError?.message || recentError?.message || profileError?.message;
  const cards = [
    {label:'Completed workouts',value:number(Number(stats?.total_workouts ?? 0)),detail:'All-time completed sessions',icon:Dumbbell,accent:'lime'},
    {label:'Sessions this week',value:number(Number(stats?.weekly_workouts ?? 0)),detail:'Monday through Sunday',icon:Activity,accent:'cyan'},
    {label:'Total training volume',value:`${number(Number(stats?.training_volume ?? 0))} kg`,detail:'Completed weighted sets',icon:TrendingUp,accent:'lime'},
    {label:'Active training days',value:number(analytics.trainingDays30),detail:'Distinct days · last 30 days',icon:CalendarDays,accent:'cyan'},
  ];
  const readableToday = displayDate(today);
  const lastWorkout = recent[0];
  const activeGoals = goalViews.filter(g => g.effectiveStatus !== 'cancelled').slice(0,3);
  return <div className="space-y-6 pb-5">
    <Reveal><div className="flex flex-wrap items-end justify-between gap-5 pb-2">
      <div><p className="eyebrow"><span className="inline-block size-1.5 rounded-full bg-primary"/> Your personal training space</p><h1 className="mt-3 text-[clamp(2.1rem,4vw,3.1rem)] font-semibold tracking-[-.055em] text-white">Welcome back, {name}<span className="text-primary">.</span></h1><p className="mt-2 max-w-xl text-sm leading-6 text-[#a9c2b1]">A clear view of your consistency, strength and progress. Every number is yours.</p></div>
      <Link href="/workouts/new" className="gym-button inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-[#092b1b]"><Plus size={17}/> Log a workout <ArrowUpRight size={15}/></Link>
    </div></Reveal>
    {fatal && <div role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-200">Some training data could not be loaded: {fatal}. Your existing records have not been changed.</div>}

    <div className="grid gap-5 xl:grid-cols-[minmax(310px,.86fr)_minmax(0,1.35fr)]">
      <MotionSurface delay={.06} className="min-w-0">
        <section className="glass-panel h-full rounded-[26px] p-5 sm:p-6" aria-label="Your training card">
          <div className="flex items-start justify-between gap-3"><div><p className="eyebrow">Training focus</p><h2 className="mt-1.5 text-xl font-semibold tracking-tight text-white">Your athlete card</h2><p className="mt-1 text-xs text-[#9db9a6]">Your training identity, built from actual sessions</p></div><span className="flex size-9 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-primary"><Layers3 size={17}/></span></div>
          <AthleteCardDeck cards={[
            { label:'Your latest session', title:lastWorkout?.notes?.trim()||'Build your momentum', detail:lastWorkout?`Recorded ${displayDate(lastWorkout.workout_date)} · ${lastWorkout.workout_exercises.length} exercises`:'Your first session is one click away',metricLabel:'Completed sessions',metric:fatal?'—':number(Number(stats?.total_workouts??0)),href:lastWorkout?`/workouts/${lastWorkout.id}/edit`:'/workouts/new',action:lastWorkout?'Open':'Start' },
            { label:'Training performance', title:'Every set adds up', detail:'Weighted training volume from your own completed exercise sets',metricLabel:'All-time volume',metric:fatal?'—':`${number(Number(stats?.training_volume??0))} kg`,href:'/reports',action:'Reports' },
            { label:'Personal records', title:topRecords[0]?.name||'Your next personal best', detail:topRecords[0]?'Your heaviest recorded external weight for this exercise':'Record your first weighted workout to build a record',metricLabel:'Heaviest weight',metric:topRecords[0]?.topWeight?`${topRecords[0].topWeight} kg`:'—',href:'/progress',action:'Progress' },
          ] satisfies [AthleteCard,AthleteCard,AthleteCard]}/>
        </section>
      </MotionSurface>
      <MotionSurface delay={.12} className="min-w-0"><TrainingCharts weeks={analytics.weeks}/></MotionSurface>
    </div>

    <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">{cards.map(({label,value,detail,icon:Icon},i)=><MotionSurface key={label} delay={i*.06} className="h-full"><article className="glass-panel metric-card glass-hover h-full rounded-[21px] p-5 transition-[border-color,background-color] sm:p-6"><div className="flex items-center justify-between gap-2"><span className="gym-stat-label">{label}</span><span className="flex size-9 items-center justify-center rounded-xl border border-primary/15 bg-primary/[.07] text-primary"><Icon size={18}/></span></div><p className="gym-stat-value mt-5 text-[clamp(1.9rem,3vw,2.5rem)]">{fatal?'—':value}</p><p className="mt-2 text-xs text-[#95b09c]">{detail}</p></article></MotionSurface>)}</div>

    <Reveal delay={.08}><div className="grid gap-5 xl:grid-cols-2">
      <section className="glass-panel rounded-[24px] p-5 sm:p-7"><div className="flex items-start justify-between gap-3"><div><p className="eyebrow">Consistency</p><h2 className="mt-2 text-xl font-semibold text-white">Keep your rhythm</h2><p className="mt-1 text-sm text-muted-foreground">Weeks containing a completed workout, last four weeks</p></div><Flame size={22} className="text-primary"/></div>
        <div className="mt-6 grid grid-cols-4 gap-3">{analytics.weeks.slice(-4).map((week,i)=><div key={week.start} className="text-center"><div className={`flex h-[76px] items-center justify-center rounded-2xl border ${week.workouts?'border-primary/25 bg-primary/[.12] text-primary':'border-white/10 bg-white/[.025] text-[#688475]'}`}>{week.workouts?<CheckCircle2 size={26}/>:<span>—</span>}</div><p className="mt-2 text-xs text-[#91ae99]">Week {i+1}</p></div>)}</div>
        <div className="mt-6 flex items-center justify-between"><p className="text-sm text-[#a4bba9]"><strong className="mr-2 text-2xl font-semibold text-white">{fatal?'—':`${analytics.activeWeeks4}/4`}</strong>active weeks</p><Link href="/insights" className="inline-flex items-center gap-1 text-xs font-bold text-primary">View insights <ArrowUpRight size={14}/></Link></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><MotionProgress value={analytics.activeWeeks4 / 4 * 100}/></div>
      </section>
      <section className="glass-panel rounded-[24px] p-5 sm:p-7"><div className="flex items-start justify-between gap-2"><div><p className="eyebrow">Movement breakdown</p><h2 className="mt-2 text-xl font-semibold text-white">Most trained exercises</h2><p className="mt-1 text-sm text-muted-foreground">Activity from your latest eight weeks</p></div><Dumbbell size={21} className="text-primary"/></div>
      {!analytics.exerciseHighlights.length?<div className="mt-6 flex min-h-[174px] items-center justify-center rounded-2xl border border-dashed border-white/10 text-center text-sm text-muted-foreground">Your exercises will appear after the first completed workout.</div>:<div className="mt-6 space-y-4">{analytics.exerciseHighlights.slice(0,4).map((ex,i)=><div key={ex.id} className="flex items-center gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xs font-bold text-primary">{String(i+1).padStart(2,'0')}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-white">{ex.name}</p><p className="mt-1 text-xs text-[#99b09f]">{ex.sessions} entries · {ex.sets} sets</p></div><ArrowRightCircle size={16} className="text-[#587361]"/></div>)}</div>}
      <Link href="/progress" className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-primary">See exercise progression <ArrowUpRight size={14}/></Link></section>
    </div></Reveal>

    <Reveal delay={.13}><div className="grid gap-5 xl:grid-cols-[minmax(0,1.28fr)_minmax(0,.9fr)]">
      <section className="glass-panel rounded-[24px] p-5 sm:p-7"><div className="flex items-start justify-between gap-3"><div><p className="eyebrow">Your journal</p><h2 className="mt-2 text-xl font-semibold text-white">Recent sessions</h2><p className="mt-1 text-sm text-muted-foreground">Your last five completed workouts</p></div><Link href="/workouts" className="inline-flex items-center gap-1 text-xs font-bold text-primary">View all <ArrowUpRight size={15}/></Link></div>
      {!recent.length?<div className="mt-6 flex min-h-[175px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-black/[.13] text-center"><Dumbbell size={28} className="text-primary"/><p className="mt-3 text-sm font-semibold text-white">No sessions recorded</p><p className="mt-1 text-xs text-muted-foreground">Log your first session to start tracking.</p><Link href="/workouts/new" className="mt-3 text-sm font-semibold text-primary hover:underline">Log workout</Link></div>:<div className="mt-5 divide-y divide-white/[.07]">{recent.map(workout=><Link key={workout.id} href={`/workouts/${workout.id}/edit`} className="group flex items-center gap-3 py-4 first:pt-0"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/[.085] text-primary"><Dumbbell size={20}/></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-white group-hover:text-primary">{workout.notes?.trim()||'Workout session'}</p><p className="mt-1 text-xs text-muted-foreground">{displayDate(workout.workout_date)} · {workout.workout_exercises.length} exercises · {workout.workout_exercises.reduce((sum,e)=>sum+e.workout_sets.filter(set=>set.is_completed).length,0)} sets</p></div><p className="shrink-0 text-sm font-semibold text-white">{number(volumeOf(workout))} kg</p><ArrowRight size={15} className="text-[#849c8a] group-hover:text-primary"/></Link>)}</div>}
      </section>
      <section className="glass-panel rounded-[24px] p-5 sm:p-7"><div className="flex items-start justify-between gap-2"><div><p className="eyebrow">Goals</p><h2 className="mt-2 text-xl font-semibold text-white">Milestone tracker</h2><p className="mt-1 text-sm text-muted-foreground">Updates as you log or edit workouts</p></div><Target size={21} className="text-primary"/></div>
      {progressFailure?<p role="alert" className="mt-6 text-sm text-red-300">Goal data unavailable: {progressFailure}</p>:!activeGoals.length?<div className="mt-6 flex min-h-[150px] flex-col justify-center rounded-2xl border border-dashed border-white/10 px-5"><p className="font-semibold text-white">Make your next goal measurable</p><p className="mt-1 text-sm text-muted-foreground">Your fitness targets will appear here.</p></div>:<div className="mt-6 space-y-5">{activeGoals.map(g=><div key={g.id}><div className="flex justify-between gap-2 text-sm"><span className="truncate font-semibold text-white">{g.title}</span><span className="font-semibold text-primary">{Math.round(g.percentage)}%</span></div><div role="progressbar" aria-label={`Progress for ${g.title}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(g.percentage)} className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><MotionProgress value={g.percentage}/></div></div>)}</div>}
      <Link href="/goals" className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-primary">Manage your goals <ArrowUpRight size={14}/></Link></section>
    </div></Reveal>

    <Reveal delay={.16}><section className="glass-panel rounded-[24px] p-5 sm:p-7"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="eyebrow">Personal bests</p><h2 className="mt-2 text-xl font-semibold text-white">Your strength milestones</h2><p className="mt-1 text-sm text-muted-foreground">Heaviest logged weight per exercise, from your own workout history</p></div><Link href="/progress" className="inline-flex items-center gap-2 text-xs font-bold text-primary">Full progress <ArrowUpRight size={14}/></Link></div>
      {progressFailure?<p role="alert" className="mt-4 text-sm text-red-300">Records unavailable.</p>:!topRecords.length?<p className="mt-5 rounded-xl border border-dashed border-white/10 p-5 text-sm text-muted-foreground">Complete a workout to build your personal records.</p>:<div className="mt-5 grid gap-3 sm:grid-cols-3">{topRecords.map((ex,i)=><div key={ex.id} className="rounded-xl border border-white/10 bg-white/[.035] p-4"><div className="flex items-center justify-between"><Award size={18} className="text-primary"/><span className="text-[11px] text-[#93ab9b]">PR {i+1}</span></div><p className="mt-3 truncate text-sm font-semibold text-white">{ex.name}</p><p className="mt-2 text-xl font-semibold text-primary">{ex.topWeight?`${ex.topWeight} kg`:'Bodyweight'}</p></div>)}</div>}
    </section></Reveal>
    <div className="flex flex-wrap items-center gap-2 text-xs text-[#819a86]"><Zap size={13} className="text-primary"/> Your statistics are calculated from private Supabase workout records. Nothing here is simulated. <span className="ml-auto">{readableToday} · Philippine time</span></div>
  </div>;
}
