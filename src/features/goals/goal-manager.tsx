'use client';
import { MotionProgress } from '@/components/ui/motion-system';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Archive, ArrowUpRight, Check, CirclePlus, Pencil, RotateCcw, Target, Trash2, X } from 'lucide-react';
import { displayDate } from '@/features/workouts/types';
import { metricLabel, metricUnit, type FitnessGoal, type GoalMetric, type GoalView } from './calculations';

export type GoalExercise = { id: number; name: string };
export type ProgressSnapshot = { goal_id: string; current_value: number; progress_percentage: number; recorded_at: string };
type GoalDraft = { title: string; metric: GoalMetric; exercise_id: string; baseline_value: string; target_value: string; start_date: string; target_date: string };
const initialDraft = (today: string): GoalDraft => ({ title: '', metric: 'workout_count', exercise_id: '', baseline_value: '0', target_value: '4', start_date: today, target_date: '' });
function fromGoal(goal: FitnessGoal): GoalDraft {
  return { title: goal.title, metric: goal.metric, exercise_id: goal.exercise_id ? String(goal.exercise_id) : '', baseline_value: String(goal.baseline_value), target_value: String(goal.target_value), start_date: goal.start_date, target_date: goal.target_date ?? '' };
}
function stateLabel(state: GoalView['effectiveStatus']) {
  return ({ active: 'In progress', completed: 'Completed', overdue: 'Overdue', cancelled: 'Archived', achieved_this_week: 'Target met this week' })[state];
}
export function GoalManager({ goals, exercises, history, today }: { goals: GoalView[]; exercises: GoalExercise[]; history: ProgressSnapshot[]; today: string }) {
  const router = useRouter();
  const [editor, setEditor] = useState<string | 'new' | null>(null);
  const [draft, setDraft] = useState<GoalDraft>(() => initialDraft(today));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  function startEdit(goal?: FitnessGoal) { setEditor(goal?.id ?? 'new'); setDraft(goal ? fromGoal(goal) : initialDraft(today)); setError(''); }
  async function send(url: string, method: string, data?: unknown) {
    const response = await fetch(url, { method, headers: data ? { 'Content-Type': 'application/json' } : {}, body: data ? JSON.stringify(data) : undefined });
    const json = await response.json();
    if (!response.ok) throw new Error(json.error ?? 'Unable to update goal');
    if (json.warning) toast.warning(`Goal saved. History sync: ${json.warning}`);
    return json;
  }
  async function save(event: FormEvent) {
    event.preventDefault(); if (!editor) return; setBusy(true); setError('');
    try {
      const goal = {
        title: draft.title.trim(), metric: draft.metric,
        exercise_id: draft.exercise_id ? Number(draft.exercise_id) : null,
        baseline_value: Number(draft.baseline_value), target_value: Number(draft.target_value),
        start_date: draft.start_date, target_date: draft.target_date || null,
      };
      if (!Number.isFinite(goal.target_value) || goal.target_value <= goal.baseline_value) throw new Error('Target must be higher than your starting value.');
      await send(editor === 'new' ? '/api/goals' : `/api/goals/${editor}`, editor === 'new' ? 'POST' : 'PATCH', goal);
      toast.success(editor === 'new' ? 'Fitness goal created' : 'Fitness goal updated');
      setEditor(null); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save your goal'); }
    finally { setBusy(false); }
  }
  async function action(goal: GoalView, verb: 'cancel' | 'reopen' | 'delete') {
    if (verb === 'delete' && !window.confirm(`Permanently delete “${goal.title}” and its progress history?`)) return;
    setBusy(true);
    try {
      await send(`/api/goals/${goal.id}`, verb === 'delete' ? 'DELETE' : 'PATCH', verb === 'delete' ? undefined : { action: verb });
      toast.success(verb === 'delete' ? 'Goal deleted' : verb === 'cancel' ? 'Goal archived' : 'Goal reopened');
      if (editor === goal.id) setEditor(null);
      router.refresh();
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Could not update goal'); }
    finally { setBusy(false); }
  }
  const counts = { active: goals.filter(g => g.effectiveStatus === 'active' || g.effectiveStatus === 'achieved_this_week').length,
    completed: goals.filter(g => g.effectiveStatus === 'completed').length,
    overdue: goals.filter(g => g.effectiveStatus === 'overdue').length };
  return <div className="space-y-7">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Your training targets</p><h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">Fitness goals<span className="text-primary">.</span></h1><p className="mt-3 max-w-2xl text-sm text-muted-foreground">Set measurable targets. Results update from completed workouts, including after edits or deletions.</p></div><button type="button" onClick={()=>startEdit()} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-[#10200b]"><CirclePlus className="size-4"/> New goal</button></div>
    <div className="grid gap-3 sm:grid-cols-3">{([['Active goals',counts.active],['Completed goals',counts.completed],['Overdue goals',counts.overdue]] as const).map(([label,count])=><div key={label} className="glass-panel rounded-2xl p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-3 text-3xl font-bold text-white">{count}</p></div>)}</div>
    {editor && <section className="glass-panel rounded-3xl p-5 sm:p-7" aria-label="Goal editor"><div className="mb-5 flex justify-between gap-3"><h2 className="text-xl font-semibold text-white">{editor==='new'?'Create a training goal':'Edit your goal'}</h2><button onClick={()=>setEditor(null)} aria-label="Close goal editor" className="rounded-lg border border-white/10 p-2 text-muted-foreground hover:text-white"><X className="size-4"/></button></div>
      <form onSubmit={save} className="grid gap-4 md:grid-cols-2">
        <label className="text-sm text-white md:col-span-2">Goal title<input required minLength={3} maxLength={120} className="form-input mt-2" value={draft.title} onChange={e=>setDraft(v=>({...v,title:e.target.value}))} placeholder="Bench press 60 kg"/></label>
        <label className="text-sm text-white">Measurement<select className="form-input mt-2" value={draft.metric} onChange={e=>{ const metric=e.target.value as GoalMetric; setDraft(v=>({...v,metric,exercise_id:(metric==='workout_count'||metric==='weekly_workouts')?'':v.exercise_id,target_value: metric==='max_weight'?'60':metric==='training_volume'?'2000':'4'})); }}>{Object.entries(metricLabel).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
        {(draft.metric==='max_weight'||draft.metric==='training_volume')&&<label className="text-sm text-white">Exercise {draft.metric==='training_volume'?'(optional)':'(required)'}<select required={draft.metric==='max_weight'} className="form-input mt-2" value={draft.exercise_id} onChange={e=>setDraft(v=>({...v,exercise_id:e.target.value}))}><option value="">{draft.metric==='training_volume'?'All exercises':'Select exercise'}</option>{exercises.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></label>}
        <label className="text-sm text-white">Starting value ({metricUnit(draft.metric)})<input required className="form-input mt-2" type="number" min="0" step={draft.metric==='workout_count'||draft.metric==='weekly_workouts'?'1':'0.01'} value={draft.baseline_value} onChange={e=>setDraft(v=>({...v,baseline_value:e.target.value}))}/></label>
        <label className="text-sm text-white">Target value ({metricUnit(draft.metric)})<input required className="form-input mt-2" type="number" min="0.01" step={draft.metric==='workout_count'||draft.metric==='weekly_workouts'?'1':'0.01'} value={draft.target_value} onChange={e=>setDraft(v=>({...v,target_value:e.target.value}))}/></label>
        <label className="text-sm text-white">Start date<input required className="form-input mt-2" type="date" value={draft.start_date} max={today} onChange={e=>setDraft(v=>({...v,start_date:e.target.value}))}/></label>
        <label className="text-sm text-white">Target date (optional)<input className="form-input mt-2" type="date" value={draft.target_date} min={draft.start_date} onChange={e=>setDraft(v=>({...v,target_date:e.target.value}))}/></label>
        <p className="md:col-span-2 text-xs leading-6 text-muted-foreground">A weekly goal resets its measurement each Monday (Philippine time) and stays recurring. Other goals become completed when their target is met. Strength uses the highest recorded external weight, not a calculated 1-rep max.</p>
        {error&&<p role="alert" className="text-sm text-red-300 md:col-span-2">{error}</p>}
        <div className="md:col-span-2"><button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-[#10200b] disabled:opacity-50"><Check className="size-4"/>{busy?'Saving…':'Save goal'}</button></div>
      </form></section>}
    {!goals.length ? <section className="glass-panel rounded-3xl p-12 text-center"><Target className="mx-auto size-10 text-primary"/><h2 className="mt-4 text-xl font-semibold text-white">Your first goal starts here</h2><p className="mt-3 text-sm text-muted-foreground">Set a weekly workout target or strength milestone to see progress based on your saved sessions.</p><button onClick={()=>startEdit()} className="mt-5 rounded-xl border border-primary/30 px-5 py-3 text-sm font-semibold text-primary">Create goal <ArrowUpRight className="inline size-4"/></button></section> :
      <div className="grid gap-4 xl:grid-cols-2">{goals.map(goal=>{
        const snapshots=history.filter(h=>h.goal_id===goal.id).slice(-4);
        return <article className="glass-panel rounded-3xl p-5 sm:p-7" key={goal.id}>
          <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className="eyebrow">{metricLabel[goal.metric]}{goal.exercises?.name?` · ${goal.exercises.name}`:''}</p><h2 className="mt-2 text-xl font-bold text-white">{goal.title}</h2></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${goal.effectiveStatus==='completed'||goal.effectiveStatus==='achieved_this_week'?'bg-primary/15 text-primary':goal.effectiveStatus==='overdue'?'bg-red-400/10 text-red-300':'bg-white/10 text-muted-foreground'}`}>{stateLabel(goal.effectiveStatus)}</span></div>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-3"><div><span className="text-3xl font-extrabold text-white">{goal.current.toLocaleString('en-PH')}</span><span className="ml-2 text-sm text-muted-foreground">/ {Number(goal.target_value).toLocaleString('en-PH')} {metricUnit(goal.metric)}</span></div><p className="text-lg font-bold text-primary">{Math.round(goal.percentage)}%</p></div>
          <div role="progressbar" aria-label={`Progress on ${goal.title}`} aria-valuenow={goal.percentage} aria-valuemin={0} aria-valuemax={100} className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/10"><MotionProgress value={goal.percentage}/></div>
          <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground"><p>Since {displayDate(goal.start_date)}</p><p>{goal.target_date?`Target: ${displayDate(goal.target_date)}`:'No deadline'}</p></div>
          {!!snapshots.length && <p className="mt-3 text-xs text-muted-foreground">Progress history: {snapshots.map(s=>`${Number(s.progress_percentage).toFixed(0)}%`).join(' → ')}</p>}
          <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4"><button disabled={busy} onClick={()=>startEdit(goal)} className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-xs font-medium text-white"><Pencil className="size-3.5"/> Edit</button><button disabled={busy} onClick={()=>action(goal,goal.status==='cancelled'?'reopen':'cancel')} className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-xs font-medium text-muted-foreground">{goal.status==='cancelled'?<RotateCcw className="size-3.5"/>:<Archive className="size-3.5"/>}{goal.status==='cancelled'?'Reopen':'Archive'}</button><button disabled={busy} onClick={()=>action(goal,'delete')} className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/25 px-3 py-2 text-xs font-medium text-red-300"><Trash2 className="size-3.5"/> Delete</button></div>
        </article>;
      })}</div>}
  </div>;
}
