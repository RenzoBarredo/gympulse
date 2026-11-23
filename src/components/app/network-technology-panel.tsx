'use client';
import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Cloud, Database, Network, RefreshCw, Server, ShieldCheck, WifiOff } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

type Result = { ok: boolean; status: number | null; elapsedMs: number | null; data: Record<string, unknown> | null; error?: string };
type Checks = { service: Result | null; exercises: Result | null; account: Result | null };

async function probe(url: string, signal: AbortSignal): Promise<Result> {
  const start = performance.now();
  try {
    const response = await fetch(url, { credentials: 'same-origin', cache: 'no-store', signal });
    const elapsedMs = Math.round(performance.now() - start);
    const data = await response.json() as Record<string, unknown>;
    return { ok: response.ok, status: response.status, elapsedMs, data, error: response.ok ? undefined : String(data.error || data.message || `HTTP ${response.status}`) };
  } catch (error) {
    if (signal.aborted) return { ok: false, status: null, elapsedMs: null, data: null, error: 'Request canceled' };
    return { ok: false, status: null, elapsedMs: Math.round(performance.now() - start), data: null, error: error instanceof Error ? error.message : 'Network request failed' };
  }
}

function Metric({ title, value, note, ok }: { title: string; value: string; note: string; ok: boolean | null }) {
  return <div className="glass-panel rounded-2xl p-5 sm:p-6"><div className="flex items-center justify-between"><p className="text-xs font-medium text-[#a6b9aa]">{title}</p><span className={`size-2 rounded-full ${ok === true ? 'bg-primary' : ok === false ? 'bg-rose-400' : 'bg-amber-300'}`}/></div>
    <p className="mt-4 text-2xl font-extrabold text-white">{value}</p><p className="mt-2 text-xs text-[#a6b9aa]">{note}</p></div>;
}

const hops = [
  { label: 'Browser', note: 'HTTP GET · same-origin', Icon: Network },
  { label: 'Next.js', note: 'App Router · proxy', Icon: Server },
  { label: 'Express.js', note: 'Node API · port 4100', Icon: Cloud },
  { label: 'Supabase', note: 'Auth · HTTPS REST · RLS', Icon: ShieldCheck },
  { label: 'PostgreSQL', note: 'Stored exercise/workout rows', Icon: Database },
];

export function NetworkTechnologyPanel() {
  const reduced = useReducedMotion();
  const [busy, setBusy] = useState(true);
  const [checks, setChecks] = useState<Checks>({ service: null, exercises: null, account: null });
  const [runId, setRunId] = useState(0);
  const run = useCallback(async (signal: AbortSignal) => {
    setBusy(true);
    const [service, exercises, account] = await Promise.all([
      probe('/api/nt/status', signal),
      probe('/api/network-catalog', signal),
      probe('/api/network-identity', signal),
    ]);
    if (!signal.aborted) { setChecks({ service, exercises, account }); setBusy(false); }
  }, []);
  useEffect(() => { const controller = new AbortController(); void run(controller.signal); return () => controller.abort(); }, [run, runId]);
  const online = Boolean(checks.service?.ok && checks.service.data?.express === 'online' && checks.exercises?.ok && checks.account?.ok);
  const exerciseCount = checks.exercises?.ok && typeof checks.exercises.data?.count === 'number' ? String(checks.exercises.data.count) : '—';
  const workoutCount = checks.account?.ok && typeof checks.account.data?.workoutCount === 'number' ? String(checks.account.data.workoutCount) : '—';
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[.035] p-4 sm:p-5"><div className="flex items-center gap-3"><span className={`size-3 rounded-full ${busy?'animate-pulse bg-amber-300':online?'bg-primary':'bg-rose-400'}`}/><div><p className="text-sm font-semibold text-white">{busy ? 'Running live HTTP checks' : online ? 'Express and database responding' : 'Network check needs attention'}</p><p className="mt-1 text-xs text-[#a4b9aa]">Measurements shown below are from this browser session.</p></div></div>
      <button type="button" disabled={busy} onClick={() => setRunId(id => id + 1)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-[#0b2418] disabled:opacity-60"><RefreshCw size={16} className={busy?'animate-spin':''}/> Test connection</button></div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Metric title="Node.js / Express.js" value={busy?'Checking…':checks.service?.data?.express==='online'?'Online':'Unavailable'} note="Endpoint /api/nt/status" ok={busy?null:checks.service?.data?.express==='online'||false}/>
      <Metric title="Supabase REST" value={busy?'Checking…':checks.exercises?.ok?'Reachable':'Unavailable'} note="Authenticated exercise query via Express" ok={busy?null:checks.exercises?.ok??false}/>
      <Metric title="Public exercise records" value={busy?'Checking…':exerciseCount} note="Count returned through Express API" ok={busy?null:checks.exercises?.ok??false}/>
      <Metric title="Private workout records" value={busy?'Checking…':workoutCount} note="JWT verified + PostgreSQL RLS" ok={busy?null:checks.account?.ok??false}/>
    </div>
    <section className="glass-panel rounded-3xl p-5 sm:p-7"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="eyebrow">Client–server topology</p><h2 className="mt-2 text-xl font-bold text-white">Live data request path</h2></div><span className="rounded-full border border-white/10 bg-white/[.04] px-3 py-1.5 text-xs text-[#b8d1c0]">HTTP locally · HTTPS to Supabase</span></div>
      <div className="mt-6 grid gap-3 sm:grid-cols-5">{hops.map(({label,note,Icon},i)=><motion.div key={label} initial={reduced?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:.25,delay:reduced?0:i*.06}} className="relative rounded-xl border border-white/10 bg-white/[.04] p-4"><Icon size={21} className="text-primary"/><p className="mt-3 text-sm font-bold text-white">{label}</p><p className="mt-1 text-[11px] leading-5 text-[#a0b7a7]">{note}</p>{i<hops.length-1&&<ArrowRight size={15} className="absolute -right-[13px] top-7 z-10 hidden text-primary sm:block"/>}</motion.div>)}</div>
      <p className="mt-5 text-xs leading-6 text-[#a6b9aa]">The browser calls GymPulse on the same origin. Next.js rewrites public diagnostics to the real Express server; authenticated routes query Supabase. Both data checks use Next.js server routes to forward an authenticated JWT; Express verifies it independently before reading RLS-protected exercises and workouts.</p>
    </section>
    <section className="glass-panel rounded-3xl p-5 sm:p-7"><p className="eyebrow">HTTP verification</p><h2 className="mt-2 text-xl font-bold text-white">Request results</h2>
      <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[520px] text-left text-xs"><thead><tr className="border-b border-white/10 text-[#9fb6a5]"><th className="py-3 pr-4">Request</th><th className="py-3 pr-4">Status</th><th className="py-3 pr-4">Round-trip</th><th className="py-3">Result</th></tr></thead><tbody>{([
        ['/api/nt/status',checks.service],['/api/network-catalog',checks.exercises],['/api/network-identity',checks.account],
      ] as [string,Result|null][]).map(([name,result])=><tr key={name} className="border-b border-white/[.06]"><td className="py-3 pr-4 font-mono text-[#c8e0ce]">{name}</td><td className="py-3 pr-4">{busy?'…':result?.status??'No response'}</td><td className="py-3 pr-4 tabular-nums">{busy?'…':result?.elapsedMs!=null?`${result.elapsedMs} ms`:'—'}</td><td className={`py-3 ${result?.ok?'text-primary':'text-rose-300'}`}>{busy?'Checking':result?.ok?'Successful':result?.error||'Unavailable'}</td></tr>)}</tbody></table></div>
      {!busy&&!online&&<div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-300/[.06] p-4 text-sm text-amber-200"><WifiOff size={18} className="mt-0.5 shrink-0"/> If the Express service is offline, run <code className="mx-1">npm run dev:network</code> in a second terminal. It must be started separately from Next.js.</div>}
    </section>
  </div>;
}
