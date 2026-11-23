'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Command, Dumbbell, FileBarChart, LayoutDashboard, Search, Target, TrendingUp, UserRound, Network, X } from 'lucide-react';

const destinations = [
  {href:'/dashboard',name:'Overview',description:'Workout statistics and recent training',icon:LayoutDashboard},
  {href:'/workouts',name:'Workout journal',description:'Find, edit, or remove saved sessions',icon:Dumbbell},
  {href:'/workouts/new',name:'Log a workout',description:'Record exercises, sets and weights',icon:Dumbbell},
  {href:'/goals',name:'Fitness goals',description:'Create and monitor measurable targets',icon:Target},
  {href:'/insights',name:'Training insights',description:'See weekly exercise activity',icon:TrendingUp},
  {href:'/progress',name:'Exercise progress',description:'Strength progression and records',icon:TrendingUp},
  {href:'/reports',name:'Analytics and reports',description:'Date filters and real CSV exports',icon:FileBarChart},
  {href:'/network',name:'Network diagnostics',description:'Test Express, Supabase and authenticated API paths',icon:Network},
  {href:'/profile',name:'My profile',description:'Student account information',icon:UserRound},
] as const;

export function CommandSearch() {
  const [open, setOpen] = useState(false);
  const [query,setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const reduced = useReducedMotion();
  const results = useMemo(()=>destinations.filter(d=>`${d.name} ${d.description}`.toLowerCase().includes(query.toLowerCase().trim())),[query]);
  useEffect(()=> {
    const listener = (event: KeyboardEvent) => {
      const target = event.target;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase()==='k') {event.preventDefault();setOpen(p=>!p);}
      if (event.key==='Escape') setOpen(false);
      if (event.key==='/' && !(target instanceof HTMLInputElement) && !(target instanceof HTMLTextAreaElement) && !(target instanceof HTMLSelectElement)) {event.preventDefault();setOpen(true);}
    };
    document.addEventListener('keydown',listener);
    return ()=>document.removeEventListener('keydown',listener);
  },[]);
  useEffect(()=>{if(open){input.current?.focus();}else{setQuery('');}},[open]);
  const go = (href:string)=>{setOpen(false);router.push(href)};
  return <>
    <button type="button" onClick={()=>setOpen(true)} aria-label="Search GymPulse pages" className="group flex min-h-11 min-w-[220px] items-center gap-3 rounded-full border border-white/[.09] bg-[#08150f]/80 px-4 text-sm text-[#8fa69a] transition hover:border-primary/30 hover:text-white xl:w-[360px]">
      <Search size={17} className="group-hover:text-primary"/><span className="flex-1 text-left">Search GymPulse...</span><kbd className="rounded-md border border-white/10 px-2 py-1 text-[10px] text-[#a4b7ac]">Ctrl K</kbd>
    </button>
    <AnimatePresence>{open && <motion.div key="palette" className="fixed inset-0 z-[100] flex items-start justify-center bg-black/75 px-4 pt-[15vh] backdrop-blur-sm" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}}>
      <motion.div role="dialog" aria-modal="true" aria-label="Search workspace pages" initial={reduced?false:{opacity:0,y:12,scale:.985}} animate={{opacity:1,y:0,scale:1}} exit={reduced?undefined:{opacity:0,y:8,scale:.99}} transition={reduced?{duration:0}:{duration:.23,ease:[.22,1,.36,1]}} className="w-full max-w-xl overflow-hidden rounded-[24px] border border-primary/20 bg-[#102018] shadow-[0_28px_110px_rgba(0,0,0,.7)]">
        <div className="flex items-center gap-3 border-b border-white/10 px-5"><Search size={20} className="text-primary"/><input ref={input} value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&results[0])go(results[0].href)}} placeholder="Where do you want to go?" aria-label="Search destination" className="h-16 w-full bg-transparent text-sm text-white outline-none placeholder:text-[#718a7c]"/><button type="button" onClick={()=>setOpen(false)} aria-label="Close search" className="rounded-lg p-2 text-[#aabdb1] hover:bg-white/10"><X size={18}/></button></div>
        <div className="max-h-[min(65vh,490px)] overflow-auto p-3"><p className="px-3 py-2 text-[10px] font-bold uppercase tracking-[.19em] text-[#779486]">Workspace destinations</p>{results.length?results.map(d=>{const Icon=d.icon;return <button key={d.href} type="button" onClick={()=>go(d.href)} className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-primary/[.09]"><span className="flex size-10 items-center justify-center rounded-xl bg-white/[.05] text-primary"><Icon size={18}/></span><span className="flex-1"><span className="block text-sm font-semibold text-white">{d.name}</span><span className="mt-1 block text-xs text-[#8ea69a]">{d.description}</span></span><ArrowUpRight size={16} className="text-[#668477] group-hover:text-primary"/></button>}) : <div className="px-4 py-10 text-center text-sm text-[#96afa1]">No matching page. Try “workouts” or “goals”.</div>}</div>
        <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 text-[11px] text-[#8fa99b]"><span>↵ Open first result · Esc Close</span><span className="inline-flex items-center gap-1"><Command size={12}/> GymPulse</span></div>
      </motion.div>
    </motion.div>}</AnimatePresence>
  </>;
}
