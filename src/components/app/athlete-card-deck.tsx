'use client';
import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Activity, ArrowLeft, ArrowRight, ArrowUpRight, Radio as Contactless, Sparkles } from 'lucide-react';

export type AthleteCard = {
  label: string;
  title: string;
  detail: string;
  metricLabel: string;
  metric: string;
  href: string;
  action: string;
};

/** Swipeable training cards; all displayed performance values arrive from the authenticated server. */
export function AthleteCardDeck({ cards }: {cards: [AthleteCard, AthleteCard, AthleteCard]}) {
  const [index,setIndex]=useState(0);
  const [direction,setDirection]=useState(1);
  const reduced=useReducedMotion();
  const choose=(next:number)=>{const safe=(next+cards.length)%cards.length;setDirection(next>=index?1:-1);setIndex(safe)};
  const active=cards[index];
  return <div className="min-w-0">
    <div className="relative mt-5 min-h-[265px] sm:min-h-[284px]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-6 top-1 bottom-1 translate-y-3 rounded-[22px] border border-white/10 bg-[#255540] opacity-75"/>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-1 bottom-1 translate-y-1.5 rounded-[22px] border border-white/12 bg-[#326a4e] opacity-90"/>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={index} initial={reduced?false:{opacity:0,x:direction*34,scale:.985}} animate={{opacity:1,x:0,scale:1}} exit={reduced?undefined:{opacity:0,x:direction*-34,scale:.985}} transition={reduced?{duration:0}:{duration:.32,ease:[.22,1,.36,1]}} drag={reduced?false:'x'} dragConstraints={{left:0,right:0}} dragElastic={.15} onDragEnd={(_,info)=>{if(info.offset.x < -75)choose(index+1);else if(info.offset.x>75)choose(index-1)}} className="training-pass absolute inset-0 touch-pan-y rounded-[22px] p-6 sm:p-7">
          <div className="relative z-10 flex items-start justify-between gap-4"><div><p className="text-xs font-extrabold tracking-tight text-[#0b3b28]">GymPulse<span className="ml-2 font-semibold text-[#18533c]">TRAINING OS</span></p><p className="mt-2 text-[10px] font-semibold uppercase tracking-[.2em] text-[#d3f6e0]">{active.label}</p></div><Contactless size={27} className="text-white/75"/></div>
          <div className="relative z-10 mt-10"><p className="max-w-[320px] truncate text-[clamp(1.3rem,2.4vw,1.8rem)] font-semibold tracking-[-.045em] text-white">{active.title}</p><p className="mt-2 line-clamp-2 text-xs leading-5 text-[#daf7e7]">{active.detail}</p></div>
          <div className="relative z-10 mt-7 flex items-end justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#c2ecd2]">{active.metricLabel}</p><p className="mt-1 text-2xl font-semibold tracking-tight text-white">{active.metric}</p></div><Link href={active.href} className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-2 text-[11px] font-semibold text-white hover:bg-white/25">{active.action}<ArrowUpRight size={13}/></Link></div>
          <div aria-hidden="true" className="pointer-events-none absolute bottom-[-40px] right-4 text-white/[.11]"><Activity size={170} strokeWidth={.8}/></div>
        </motion.div>
      </AnimatePresence>
    </div>
    <div className="mt-5 flex items-center justify-between gap-2"><div className="flex items-center gap-2"><button type="button" onClick={()=>choose(index-1)} aria-label="Previous training card" className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/[.05] text-white transition hover:border-primary/30 hover:text-primary"><ArrowLeft size={15}/></button><div className="flex items-center gap-1.5" aria-label={`Training card ${index+1} of ${cards.length}`}>{cards.map((c,i)=><button key={c.label} type="button" onClick={()=>choose(i)} aria-label={`Show ${c.label}`} aria-current={index===i?'true':undefined} className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${index===i?'w-6 bg-primary':'w-1.5 bg-[#577968] hover:bg-[#99bca4]'}`}/>)}</div><button type="button" onClick={()=>choose(index+1)} aria-label="Next training card" className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/[.05] text-white transition hover:border-primary/30 hover:text-primary"><ArrowRight size={15}/></button></div><p className="inline-flex items-center gap-1.5 text-[11px] text-[#9db7a4]"><Sparkles size={13} className="text-primary"/> Swipe to explore</p></div>
  </div>;
}
