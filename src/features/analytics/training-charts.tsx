'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import type { WeekPoint } from './metrics';

type Mode = 'workouts' | 'volume';
export function TrainingCharts({ weeks }: { weeks: WeekPoint[] }) {
  const [mode, setMode] = useState<Mode>('workouts');
  const reducedMotion = useReducedMotion();
  const hasData = weeks.some(w => w.workouts > 0);
  return <section className="glass-panel overflow-hidden rounded-3xl p-5 sm:p-7" aria-label="Performance overview">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="eyebrow">Performance overview</p><h2 className="mt-2 text-xl font-semibold tracking-tight text-white">Training in motion</h2><p className="mt-1 text-sm text-muted-foreground">Completed sessions · Monday–Sunday, Philippine time</p></div>
      <div className="flex rounded-xl border border-white/10 bg-[#081810]/75 p-1.5" aria-label="Chart metric">
        {(['workouts','volume'] as const).map(option => <button key={option} type="button" onClick={()=>setMode(option)} aria-pressed={mode===option}
          className={`relative isolate rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${mode===option ? 'text-[#10200b]' : 'text-muted-foreground hover:text-white'}`}>{mode===option && <motion.span layoutId="gym-chart-tab" className="absolute inset-0 -z-10 rounded-lg bg-primary" transition={reducedMotion?{duration:0}:{type:'spring',stiffness:360,damping:30}}/>}{option==='workouts'?'Workouts':'Volume'}</button>)}
      </div>
    </div>
    {!hasData ? <div className="mt-7 flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#0e2016]/50 px-4 text-center"><p className="font-semibold text-white">Your progress graph begins with your first workout</p><p className="mt-2 max-w-sm text-sm text-muted-foreground">Log a completed session and it will appear in this chart automatically.</p></div> :
      <div className="mt-7 h-64 w-full sm:h-72" role="img" aria-label={`Weekly ${mode} for the past eight weeks`}>
        <AnimatePresence mode="wait" initial={false}>
        <motion.div key={mode} className="h-full w-full"
          initial={reducedMotion ? false : { opacity: 0, y: 7 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -5 }}
          transition={reducedMotion ? { duration: 0 } : { duration: .2, ease: [.22, 1, .36, 1] }}>
        <ResponsiveContainer width="100%" height="100%">
          {mode==='workouts' ?
            <BarChart data={weeks} margin={{ top: 8, right: 8, bottom: 0, left: -25 }}>
              <CartesianGrid stroke="#37604a" strokeOpacity={0.35} vertical={false} strokeDasharray="3 6"/>
              <XAxis dataKey="week" stroke="#a1b8a7" fontSize={11} tickLine={false} axisLine={false} dy={10}/>
              <YAxis allowDecimals={false} stroke="#a1b8a7" fontSize={11} tickLine={false} axisLine={false}/>
              <Tooltip cursor={{ fill: 'rgba(110,241,173,0.075)' }} contentStyle={{background:'#15291e',border:'1px solid #3b5944',borderRadius:12,color:'#f4f6fa'}} labelFormatter={value=>`Week of ${value}`} formatter={value=>[Number(value).toLocaleString('en-PH'),'Workouts']}/>
              <Bar dataKey="workouts" name="Workouts" fill="#6ef1ad" radius={[7,7,0,0]} maxBarSize={38} isAnimationActive={!reducedMotion} animationDuration={900} animationEasing="ease-out"/>
            </BarChart> :
            <AreaChart data={weeks} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
              <defs><linearGradient id="gympulse-volume" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#78e4bd" stopOpacity={0.3}/><stop offset="100%" stopColor="#78e4bd" stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid stroke="#37604a" strokeOpacity={0.35} vertical={false} strokeDasharray="3 6"/>
              <XAxis dataKey="week" stroke="#a1b8a7" fontSize={11} tickLine={false} axisLine={false} dy={10}/>
              <YAxis stroke="#a1b8a7" fontSize={11} tickLine={false} axisLine={false} tickFormatter={n=>n>=1000?`${(n/1000).toFixed(1)}k`:String(n)}/>
              <Tooltip contentStyle={{background:'#15291e',border:'1px solid #3b5944',borderRadius:12,color:'#f4f6fa'}} labelFormatter={value=>`Week of ${value}`} formatter={value=>[`${Number(value).toLocaleString('en-PH')} kg`,'Volume']}/>
              <Area type="monotone" dataKey="volume" stroke="#78e4bd" strokeWidth={2.5} fill="url(#gympulse-volume)" activeDot={{r:5,fill:'#78e4bd'}} isAnimationActive={!reducedMotion} animationDuration={900} animationEasing="ease-out"/>
            </AreaChart>}
        </ResponsiveContainer>
        </motion.div>
        </AnimatePresence>
      </div>}
    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-xs text-muted-foreground"><p>Charts update from completed workout records.</p><p>Volume = completed sets × reps × weight</p></div>
  </section>;
}
