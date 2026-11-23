'use client';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Dumbbell, Plus, Trash2, LoaderCircle, Save } from 'lucide-react';
import type { CatalogExercise, WorkoutInput, WorkoutEntry } from './types';

type Props = { exercises: CatalogExercise[]; workoutId?: string; initial?: WorkoutInput };
export function WorkoutForm({ exercises, workoutId, initial }: Props) {
  const router = useRouter();
  const [date, setDate] = useState(initial?.workout_date || new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()));
  const [notes, setNotes] = useState(initial?.notes || '');
  const [entries, setEntries] = useState<WorkoutEntry[]>(initial?.entries || [{ exercise_id: exercises[0]?.id || 0, sets: [{ reps: 10, weight_kg: null }] }]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const changeExercise = (i: number, exercise_id: number) => setEntries(old => old.map((e,j) => j === i ? { ...e, exercise_id } : e));
  const changeSet = (i: number, j: number, field: 'reps' | 'weight_kg', value: string) => setEntries(old => old.map((entry, index) => index !== i ? entry : {
    ...entry, sets: entry.sets.map((set, k) => k !== j ? set : { ...set, [field]: field === 'weight_kg' && value === '' ? null : Number(value) }),
  }));
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch(workoutId ? `/api/workouts/${workoutId}` : '/api/workouts', {
        method: workoutId ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workout_date: date, notes, entries }),
      });
      const result: { error?: string; id?: string; goalWarning?: string } = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not save workout');
      toast.success(workoutId ? 'Workout updated successfully' : 'Workout saved successfully'); if(result.goalWarning) toast.warning(`Workout saved; goal history sync issue: ${result.goalWarning}`); router.push('/workouts'); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Network error, try again'); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="space-y-6">
    <div className="glass-panel grid gap-5 rounded-2xl p-5 sm:grid-cols-2 sm:p-7">
      <label className="text-sm font-medium text-white">Workout date<input required className="form-input mt-2" type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
      <label className="text-sm font-medium text-white">Notes (optional)<input className="form-input mt-2" maxLength={1000} placeholder="Push day, felt strong…" value={notes} onChange={e=>setNotes(e.target.value)}/></label>
    </div>
    {entries.map((entry,i)=><div key={i} className="glass-panel rounded-2xl p-5 sm:p-7">
      <div className="mb-5 flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Dumbbell className="size-5"/></div><p className="flex-1 font-semibold text-white">Exercise {i + 1}</p><button type="button" aria-label={`Remove exercise ${i+1}`} disabled={entries.length === 1} onClick={()=>setEntries(old=>old.filter((_,j)=>i!==j))} className="rounded-lg p-2 text-muted-foreground hover:bg-red-500/10 hover:text-red-300 disabled:opacity-30"><Trash2 className="size-4"/></button></div>
      <label className="block text-sm text-muted-foreground">Exercise<select required className="form-input mt-2" value={entry.exercise_id} onChange={e=>changeExercise(i,Number(e.target.value))}>{exercises.map(e=><option key={e.id} value={e.id}>{e.name} · {e.muscle_group}</option>)}</select></label>
      <div className="mt-5 grid grid-cols-[40px_1fr_1fr_42px] items-center gap-2 text-xs text-muted-foreground"><span>Set</span><span>Reps</span><span>Weight (kg)</span><span/></div>
      <div className="mt-2 space-y-2">{entry.sets.map((set,j)=><div key={j} className="grid grid-cols-[40px_1fr_1fr_42px] items-center gap-2"><span className="text-center text-sm text-primary">{j+1}</span><input aria-label={`Exercise ${i+1} set ${j+1} reps`} className="form-input" type="number" min="1" max="1000" step="1" required value={set.reps} onChange={e=>changeSet(i,j,'reps',e.target.value)}/><input aria-label={`Exercise ${i+1} set ${j+1} weight in kg`} className="form-input" type="number" min="0" max="3000" step="0.25" placeholder="BW" value={set.weight_kg ?? ''} onChange={e=>changeSet(i,j,'weight_kg',e.target.value)}/><button type="button" aria-label={`Remove set ${j+1}`} disabled={entry.sets.length===1} onClick={()=>setEntries(old=>old.map((x,k)=>k===i?{...x,sets:x.sets.filter((_,s)=>s!==j)}:x))} className="flex justify-center text-muted-foreground hover:text-red-300 disabled:opacity-30"><Trash2 className="size-4"/></button></div>)}</div>
      <button type="button" disabled={entry.sets.length>=20} onClick={()=>setEntries(old=>old.map((x,k)=>k===i?{...x,sets:[...x.sets,{reps:10,weight_kg:null}]}:x))} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm text-white hover:border-primary/30"><Plus className="size-4"/> Add set</button>
    </div>)}
    <button type="button" disabled={entries.length>=20 || !exercises.length} onClick={()=>setEntries(old=>[...old,{exercise_id:exercises[0].id,sets:[{reps:10,weight_kg:null}]}])} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 py-5 text-sm font-semibold text-white hover:border-primary/50"><Plus className="size-4"/> Add another exercise</button>
    {error && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-200">{error}</p>}
    <div className="flex items-center justify-end gap-3"><button type="button" onClick={()=>router.push('/workouts')} className="rounded-xl border border-white/20 px-5 py-3 text-sm">Cancel</button><button disabled={busy || !exercises.length} type="submit" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-6 font-bold text-[#10200b] disabled:opacity-40">{busy?<LoaderCircle className="size-4 animate-spin"/>:<Save className="size-4"/>}{busy?'Saving…':workoutId?'Update workout':'Save workout'}</button></div>
  </form>;
}
