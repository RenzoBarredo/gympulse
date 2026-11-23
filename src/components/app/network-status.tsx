'use client';

import { useCallback, useEffect, useState } from 'react';
import { Activity, ArrowUpRight, Cloud, RefreshCw } from 'lucide-react';
import { classifyHealthResponse, type HealthResponse, type HealthState } from '@/features/network/connection';

export function NetworkStatus({ compact = false }: { compact?: boolean }) {
  const [state, setState] = useState<HealthState>('checking');
  const [details, setDetails] = useState<HealthResponse | null>(null);
  const [open, setOpen] = useState(false);
  const check = useCallback(async (signal?: AbortSignal) => {
    setState('checking');
    try {
      const response = await fetch('/api/health', { method: 'GET', credentials: 'same-origin', cache: 'no-store', signal });
      const data: HealthResponse = await response.json();
      if (signal?.aborted) return;
      setDetails(data);
      setState(classifyHealthResponse(response.ok, data));
    } catch {
      if (!signal?.aborted) { setDetails(null); setState('unavailable'); }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void check(controller.signal);
    const tick = window.setInterval(() => {
      if (document.visibilityState === 'visible') void check(controller.signal);
    }, 60000);
    return () => { controller.abort(); window.clearInterval(tick); };
  }, [check]);

  const labels: Record<HealthState, string> = {
    checking: 'Checking connection', ready: 'Database connected', 'signed-out': 'Sign-in required',
    unavailable: 'Connection issue', missing: 'Setup required',
  };
  const isReady = state === 'ready';
  return <div className="relative">
    <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`Network details: ${labels[state]}`} className={`inline-flex min-h-9 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${isReady ? 'border-emerald-300/20 bg-emerald-300/[.08] text-[#b9f5d0]' : 'border-white/10 bg-white/[.045] text-[#c6d2c9]'} ${compact?'w-full justify-start':'whitespace-nowrap'}`}>
      <span className={`size-2 shrink-0 rounded-full ${isReady?'bg-primary shadow-[0_0_13px_rgba(110,241,176,.8)]':state==='checking'?'animate-pulse bg-amber-300':'bg-amber-400'}`}/>
      <span>{compact ? labels[state] : (isReady ? 'Live backend' : labels[state])}</span>
      <Activity size={13} className="ml-auto opacity-60"/>
    </button>
    {open && <div role="status" className={`absolute z-[70] mt-2 w-[285px] rounded-2xl border border-white/15 bg-[#102019] p-4 shadow-[0_28px_90px_rgba(0,0,0,.55)] backdrop-blur-2xl ${compact?'bottom-full left-0 mb-2':'right-0'}`}>
      <p className="flex items-center gap-2 text-sm font-semibold text-white"><Cloud size={16} className="text-primary"/> GymPulse network</p>
      <p className="mt-2 text-xs leading-5 text-[#a7b9af]">Status is checked against your actual authenticated Next.js API and Supabase database.</p>
      <div className="mt-4 space-y-2 text-xs">
        <p className="flex items-center justify-between"><span>Application API</span><span className="text-[#d5e8d9]">{details?.web==='ok'?'Responding':'Not verified'}</span></p>
        <p className="flex items-center justify-between"><span>Authentication</span><span className="text-[#d5e8d9]">{details?.auth?.replaceAll('_',' ') || 'Not verified'}</span></p>
        <p className="flex items-center justify-between"><span>Database & schema</span><span className={isReady?'text-primary':'text-amber-300'}>{isReady?'Verified':details?.database?.replaceAll('_',' ') || 'Not verified'}</span></p>
      </div>
      <button type="button" onClick={() => void check()} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[.06] py-2 text-xs font-semibold text-white hover:bg-white/[.1]"><RefreshCw size={13}/> Recheck now</button>
      <a href="/api/health" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs text-primary">View diagnostic response <ArrowUpRight size={13}/></a>
    </div>}
  </div>;
}
