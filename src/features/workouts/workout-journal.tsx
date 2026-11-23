'use client';
import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { ArrowUpRight, Dumbbell, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { DeleteWorkout } from './delete-workout';
import { displayDate, workload, type WorkoutRow } from './types';

export function WorkoutJournal({ workouts }: { workouts: WorkoutRow[] }) {
  const [search, setSearch] = useState('');
  const reducedMotion = useReducedMotion();
  const [exercise, setExercise] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const options = useMemo(() => [...new Set(workouts.flatMap(w => w.workout_exercises.map(e=>e.exercises?.name || 'Exercise')))].sort(), [workouts]);
  const filtered = useMemo(() => workouts.filter(w => {
    const haystack = `${w.notes} ${w.workout_exercises.map(e=>e.exercises?.name || '').join(' ')}`.toLowerCase();
    return haystack.includes(search.toLowerCase().trim()) && (exercise==='all' || w.workout_exercises.some(e=>e.exercises?.name===exercise)) && (!from || w.workout_date>=from) && (!to || w.workout_date<=to);
  }),[workouts,search,exercise,from,to]);
  const reset = () => { setSearch(''); setExercise('all'); setFrom(''); setTo(''); };
  return <div className="space-y-5">
    <section className="glass-panel rounded-2xl p-4 sm:p-5" aria-label="Workout history filters">
      <div className="mb-4 flex items-center justify-between gap-3"><p className="flex items-center gap-2 text-sm font-semibold text-white"><SlidersHorizontal className="size-4 text-primary"/> Find a session</p><button type="button" onClick={reset} className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"><RotateCcw className="size-3.5"/> Reset</button></div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_0.9fr_0.9fr]">
        <label className="relative"><span className="sr-only">Search workout notes or exercise names</span><Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground"/><input className="form-input pl-10" type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search workouts or exercises"/></label>
        <label><span className="sr-only">Filter by exercise</span><select className="form-input" value={exercise} onChange={e=>setExercise(e.target.value)}><option value="all">All exercises</option>{options.map(name=><option key={name} value={name}>{name}</option>)}</select></label>
        <label><span className="sr-only">From date</span><input className="form-input" type="date" aria-label="From date" title="From date" value={from} max={to||undefined} onChange={e=>setFrom(e.target.value)}/></label>
        <label><span className="sr-only">Through date</span><input className="form-input" type="date" aria-label="Through date" title="Through date" value={to} min={from||undefined} onChange={e=>setTo(e.target.value)}/></label>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Showing {filtered.length} of {workouts.length} saved sessions</p>
    </section>
    {filtered.length===0 ? <div className="glass-panel flex flex-col items-center rounded-3xl p-12 text-center"><Dumbbell className="size-10 text-primary"/><h2 className="mt-4 text-lg font-semibold text-white">{workouts.length?'No matching workouts':'No workouts yet'}</h2><p className="mt-2 max-w-md text-sm text-muted-foreground">{workouts.length?'Try adjusting the search term, exercise, or dates.':'Log your first session to start tracking progress.'}</p>{workouts.length?<button onClick={reset} className="mt-5 rounded-xl border border-white/15 px-5 py-2.5 text-sm text-primary">Clear filters</button>:<Link href="/workouts/new" className="mt-5 rounded-xl border border-primary/30 px-5 py-2.5 text-sm text-primary">Create first workout</Link>}</div> :
    <div className="space-y-3"><AnimatePresence initial={false}>{filtered.map(workout=><motion.article key={workout.id} layout={!reducedMotion} initial={reducedMotion ? false : {opacity:0,y:8}} animate={{opacity:1,y:0}} exit={reducedMotion ? undefined : {opacity:0,y:-8}} transition={{duration:.24}} className="glass-panel glass-hover rounded-2xl p-5 transition-colors sm:p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div className="flex items-start gap-3"><div className="flex size-11 items-center justify-center rounded-xl bg-primary/[.08] text-primary"><Dumbbell className="size-5"/></div><div><p className="text-base font-bold text-white">{workout.notes?.trim() || 'Workout session'}</p><p className="mt-1 text-xs text-muted-foreground">{displayDate(workout.workout_date)} · {workout.workout_exercises.length} exercises · {workout.workout_exercises.reduce((count,e)=>count+e.workout_sets.filter(set=>set.is_completed).length,0)} sets</p></div></div><div className="flex items-center gap-2"><Link href={`/workouts/${workout.id}/edit`} className="inline-flex items-center gap-1 rounded-xl border border-white/15 px-3 py-2.5 text-xs font-semibold text-white hover:border-primary/30 hover:text-primary">Edit <ArrowUpRight className="size-3.5"/></Link><DeleteWorkout id={workout.id}/></div></div>
      <div className="mt-5 flex flex-wrap items-center gap-2">{[...workout.workout_exercises].sort((a,b)=>a.position-b.position).map(e=><span key={e.id} className="rounded-lg border border-white/10 bg-white/[.04] px-3 py-2 text-xs text-muted-foreground">{e.exercises?.name || 'Exercise'} · {e.workout_sets.length} sets</span>)}</div><div className="mt-5 flex items-center justify-between border-t border-white/[.06] pt-4 text-xs text-muted-foreground"><span>Completed weighted volume</span><span className="text-base font-bold text-primary">{Math.round(workload(workout)).toLocaleString('en-PH')} kg</span></div>
    </motion.article>)}</AnimatePresence></div>}
  </div>;
}
