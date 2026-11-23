'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import {
  Activity, ArrowLeft, ArrowUpRight, BarChart3, ChevronRight, Dumbbell,
  FileBarChart, LayoutDashboard, Menu, PanelLeftClose, PanelLeftOpen,
  Plus, Target, TrendingUp, UserRound, X, Network,
} from 'lucide-react';
import { SignOut } from './sign-out';
import { CommandSearch } from './command-search';
import { NetworkStatus } from './network-status';

const navigation: { href: string; label: string; icon: LucideIcon; section: string }[] = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard, section: 'workspace' },
  { href: '/workouts', label: 'Workout journal', icon: Dumbbell, section: 'workspace' },
  { href: '/insights', label: 'Training insights', icon: BarChart3, section: 'workspace' },
  { href: '/goals', label: 'Fitness goals', icon: Target, section: 'workspace' },
  { href: '/progress', label: 'Exercise progress', icon: TrendingUp, section: 'workspace' },
  { href: '/reports', label: 'Analytics & reports', icon: FileBarChart, section: 'workspace' },
  { href: '/network', label: 'Network diagnostics', icon: Network, section: 'workspace' },
  { href: '/profile', label: 'My profile', icon: UserRound, section: 'account' },
];

function isCurrent(path: string, href: string) {
  return path === href || (href === '/workouts' && path.startsWith('/workouts/'));
}

export function WorkspaceShell({ email, children }: { email: string; children: ReactNode }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const current = navigation.find(item => isCurrent(pathname,item.href));

  useEffect(()=>{ setMobileOpen(false); },[pathname]);
  useEffect(()=>{
    const listener=(e: KeyboardEvent)=>{if(e.key==='Escape')setMobileOpen(false)};
    document.addEventListener('keydown',listener);
    return ()=>document.removeEventListener('keydown',listener);
  },[]);

  const item=(href:string,label:string,Icon:LucideIcon)=>{
    const active=isCurrent(pathname,href);
    return <Link key={href} href={href} onClick={()=>setMobileOpen(false)} aria-current={active?'page':undefined} title={collapsed?label:undefined} className={`gym-nav-link group relative mb-1 flex min-h-11 items-center gap-3 overflow-hidden rounded-xl px-3.5 py-3 text-[13px] font-semibold transition-colors ${collapsed?'lg:justify-center lg:px-2.5':''} ${active?'text-[#071a11]':'text-[#a6b9aa] hover:bg-white/[.06] hover:text-white'}`}>
      {active && <motion.span layoutId="gym-active-link" className="absolute inset-0 rounded-xl bg-primary shadow-[0_8px_30px_rgba(103,235,166,.16)]" transition={reduced?{duration:0}:{type:'spring',stiffness:450,damping:40}}/>}
      <Icon aria-hidden="true" size={18} className={`relative z-10 shrink-0 ${active?'text-[#0b3020]':'group-hover:text-primary'}`}/>
      <span className={`relative z-10 truncate ${collapsed?'lg:sr-only':''}`}>{label}</span>
      {active && !collapsed && <ChevronRight size={14} className="relative z-10 ml-auto hidden lg:block"/>}
    </Link>;
  };

  return <div className="page-background verdelo-workspace min-h-screen">
    <a href="#workspace-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-black">Skip to main content</a>

    <header className="fixed inset-x-0 top-0 z-40 flex h-[70px] items-center justify-between border-b border-white/[.08] bg-[#0b1711]/95 px-5 backdrop-blur-md lg:hidden">
      <Link href="/dashboard" className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-white"><span className="flex size-9 items-center justify-center rounded-xl bg-primary text-[#0c2618]"><Activity size={19}/></span>Gym<span className="-ml-2.5 text-primary">Pulse</span></Link>
      <button type="button" onClick={()=>setMobileOpen(v=>!v)} aria-expanded={mobileOpen} aria-controls="gympulse-sidebar" aria-label={mobileOpen?'Close navigation':'Open navigation'} className="rounded-xl border border-white/15 bg-white/[.05] p-2.5 text-white">{mobileOpen?<X size={21}/>:<Menu size={21}/>}</button>
    </header>

    <AnimatePresence>{mobileOpen && <motion.button type="button" key="mobile-overlay" aria-label="Close navigation" className="fixed inset-0 z-40 bg-[#030a06]/80 backdrop-blur-sm lg:hidden" onClick={()=>setMobileOpen(false)} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}/>}</AnimatePresence>

    <aside id="gympulse-sidebar" aria-label="Student workspace navigation" className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col overflow-hidden border-r border-[#e1fae5]/[.09] bg-[#0f1913]/95 backdrop-blur-md transition-[width,transform] duration-[260ms] ease-[cubic-bezier(.22,1,.36,1)] lg:translate-x-0 ${collapsed?'lg:w-[79px]':'lg:w-[260px]'} ${mobileOpen?'translate-x-0':'-translate-x-full'}`}>
      <div className={`flex h-[88px] shrink-0 items-center border-b border-white/[.055] px-5 ${collapsed?'lg:justify-center lg:px-2':''}`}>
        <Link href="/dashboard" title="GymPulse" className="flex items-center gap-3 whitespace-nowrap text-xl font-extrabold tracking-[-.05em] text-white"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-[#082518] shadow-[0_0_36px_rgba(106,240,167,.1)]"><Activity size={21}/></span><span className={collapsed?'lg:hidden':''}>Gym<span className="text-primary">Pulse</span><span className="ml-2 rounded-md bg-white/[.06] px-1.5 py-1 align-middle text-[9px] font-bold uppercase tracking-widest text-[#a1bba8]">OS</span></span></Link>
      </div>
      <div className={`px-3.5 pt-5 ${collapsed?'lg:px-2.5':''}`}>
        <div title={email} className={`flex items-center gap-2.5 overflow-hidden rounded-xl border border-white/[.08] bg-white/[.035] px-3 py-3 ${collapsed?'lg:justify-center lg:px-2':''}`}><span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#294e38] text-sm font-bold text-primary">{email.charAt(0).toUpperCase()}</span><div className={`min-w-0 ${collapsed?'lg:hidden':''}`}><p className="truncate text-xs font-semibold text-white">My training space</p><p className="mt-1 truncate text-[10px] text-[#8fa89b]">{email}</p></div></div>
      </div>
      <nav className={`mt-6 min-h-0 flex-1 overflow-y-auto px-3.5 pb-5 ${collapsed?'lg:px-2.5':''}`}>
        <p className={`mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-[#78917f] ${collapsed?'lg:sr-only':''}`}>Workspace</p>
        {navigation.filter(n=>n.section==='workspace').map(({href,label,icon})=>item(href,label,icon))}
        <div className="my-5 border-t border-white/[.065]"/>
        <p className={`mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-[#78917f] ${collapsed?'lg:sr-only':''}`}>Account</p>
        {navigation.filter(n=>n.section==='account').map(({href,label,icon})=>item(href,label,icon))}
      </nav>
      <div className={`shrink-0 space-y-3 border-t border-white/[.065] p-3.5 ${collapsed?'lg:px-2.5':''}`}>
        <div className={collapsed?'lg:hidden':''}><NetworkStatus compact/></div>
        <div className={`rounded-xl bg-black/20 ${collapsed?'lg:[&_button]:justify-center lg:[&_button]:px-2 lg:[&_button]:text-[0px]':''}`}><SignOut/></div>
        <Link href="/" className={`flex min-h-9 items-center gap-2.5 rounded-xl px-3 text-xs text-[#94a99c] hover:bg-white/[.05] hover:text-white ${collapsed?'lg:justify-center':''}`} title="Return to homepage"><ArrowLeft size={16}/><span className={collapsed?'lg:sr-only':''}>Public homepage</span></Link>
        <button type="button" onClick={()=>setCollapsed(v=>!v)} className={`hidden w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-[#94a99c] hover:bg-white/[.05] hover:text-white lg:flex ${collapsed?'lg:justify-center':''}`} aria-label={collapsed?'Expand sidebar':'Collapse sidebar'} title={collapsed?'Expand sidebar':'Collapse sidebar'}>{collapsed?<PanelLeftOpen size={16}/>:<PanelLeftClose size={16}/>} {!collapsed&&'Collapse sidebar'}</button>
      </div>
    </aside>

    <div className={`min-w-0 transition-[padding] duration-[260ms] ease-[cubic-bezier(.22,1,.36,1)] ${collapsed?'lg:pl-[79px]':'lg:pl-[260px]'}`}>
      <div className="sticky top-0 z-30 hidden h-[88px] items-center justify-between gap-4 border-b border-white/[.06] bg-[#0b1610]/90 px-7 backdrop-blur-md lg:flex xl:px-10">
        <div className="flex min-w-0 items-center gap-5"><CommandSearch/><span className="hidden truncate text-xs font-semibold text-[#a8bcaf] 2xl:block">/ <span className="text-white">{current?.label ?? 'Your workspace'}</span></span></div>
        <div className="flex items-center gap-3"><NetworkStatus/><Link href="/workouts/new" className="gym-button inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-3 text-xs font-bold text-[#082116]"><Plus size={17}/> Log workout <ArrowUpRight size={14}/></Link></div>
      </div>
      <div className="flex items-center justify-between gap-3 border-b border-white/[.06] px-5 pb-3 pt-[83px] lg:hidden"><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-widest text-primary">Your workspace</p><p className="mt-1 truncate text-base font-bold text-white">{current?.label??'Dashboard'}</p></div><Link href="/workouts/new" className="flex min-h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-bold text-[#0a2014]"><Plus size={15}/> Log workout</Link></div>
      <main id="workspace-content" className="mx-auto min-h-[calc(100vh-88px)] w-full max-w-[1680px] px-5 pb-16 pt-6 sm:px-7 lg:px-8 lg:pt-8 xl:px-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={pathname}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
            transition={reduced ? { duration: 0 } : { duration: .22, ease: [.22, 1, .36, 1] }}
          >{children}</motion.div>
        </AnimatePresence>
      </main>
    </div>
  </div>;
}
