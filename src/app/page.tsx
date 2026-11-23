import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  Check,
  CircleDot,
  Database,
  Dumbbell,
  Fingerprint,
  Goal,
  Layers3,
  ShieldCheck,
} from "lucide-react";

import { SiteHeader } from "@/components/landing/site-header";
import { WorkspacePreview } from "@/components/landing/workspace-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MotionSurface, Reveal } from "@/components/ui/motion-system";

const features = [
  { title: "Workout logging", description: "Record exercises, sets, reps and weights in a structured training history.", icon: Dumbbell },
  { title: "Progress analytics", description: "Make sense of your training frequency, volume, and strength over time.", icon: ChartNoAxesCombined },
  { title: "Fitness goals", description: "Set measurable targets and track progress based on recorded workouts.", icon: Goal },
  { title: "Private by design", description: "Your personal data belongs to your account, secured by database-level rules.", icon: Fingerprint },
] as const;

export default function HomePage() {
  return (
    <div className="page-background relative min-h-screen overflow-hidden">
      <div aria-hidden="true" className="activity-grid pointer-events-none absolute inset-x-0 top-0 h-[840px] opacity-[.16] [mask-image:linear-gradient(to_bottom,black,transparent)]"/>
      <div aria-hidden="true" className="pointer-events-none absolute -top-52 left-[35%] h-[500px] w-[640px] rounded-full bg-[#28553d]/20 blur-[120px]" />
      <SiteHeader />
      <main>
        <section className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-20 sm:px-8 md:pt-28 lg:grid-cols-[.98fr_1.02fr] lg:gap-10 lg:px-12 lg:pb-32 lg:pt-32">
          <Reveal className="relative z-10 max-w-[620px]">
            <Badge className="mb-8 border-primary/25 bg-primary/[.09] px-4 py-2 text-primary"><CircleDot className="size-3" /> A smarter way to stay consistent</Badge>
            <h1 className="font-display text-[clamp(3.3rem,6vw,6.25rem)] font-extrabold leading-[1.025] tracking-[-.078em] text-white">
              Built to train.<br />Made to <span className="bg-[linear-gradient(95deg,#6ef1ad,#d9ffb1_55%,#80e5d9)] bg-clip-text text-transparent">progress.</span>
            </h1>
            <p className="mt-7 max-w-[500px] text-[15px] leading-8 text-[#9fb5a4] sm:text-base">
              Your personal training headquarters. Log every set, uncover your strength trends, and work toward meaningful goals — all in a private workspace for student gym-goers.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button asChild size="lg"><Link href="/signup">Start your training log <ArrowUpRight className="size-4" /></Link></Button>
              <Button asChild size="lg" variant="outline"><Link href="#features">Explore features <ArrowRight className="size-4" /></Link></Button>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-6 text-xs text-[#9cb3a2]">
              <span className="inline-flex items-center gap-2"><Check className="size-3.5 text-primary" /> Built for daily logging</span>
              <span className="inline-flex items-center gap-2"><Check className="size-3.5 text-primary" /> Strength & volume insights</span>
              <span className="inline-flex items-center gap-2"><Check className="size-3.5 text-primary" /> Private workout records</span>
            </div>
          </Reveal>
          <Reveal delay={0.18} distance={22}><WorkspacePreview /></Reveal>
        </section>

        <section id="features" className="relative scroll-mt-24 border-t border-white/[0.07] bg-[#0d1911]/65 py-24 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <div className="mb-11 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div className="max-w-xl">
                <p className="mb-4 text-xs font-bold uppercase tracking-[0.20em] text-primary">Designed around your journey</p>
                <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">The tools behind your next breakthrough.</h2>
              </div>
              <p className="max-w-sm text-sm leading-7 text-muted-foreground">A focused fitness platform, built around the activities students actually need to record and understand.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {features.map(({ title, description, icon: Icon }, index) => (
                <MotionSurface key={title} delay={index*.075} className="h-full"><Card className="glass-panel glass-hover group h-full p-6 transition-[background-color,border-color]">
                  <div className="mb-11 flex items-center justify-between"><span className="flex size-11 items-center justify-center rounded-2xl border border-primary/15 bg-primary/[0.08] text-primary"><Icon className="size-5" /></span><span className="text-xs tabular-nums text-white/30">0{index + 1}</span></div>
                  <h3 className="text-base font-semibold text-white">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
                </Card></MotionSurface>
              ))}
            </div>
          </div>
        </section>

        <section id="architecture" className="scroll-mt-24 py-24 sm:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:px-12">
            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.20em] text-primary">Built for reliability</p>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">More than a good-looking dashboard.</h2>
              <p className="mt-5 max-w-lg text-sm leading-7 text-muted-foreground">GymPulse now includes account flows, a PostgreSQL schema, private workout logging, and secure server-side operations. Connect a Supabase project to activate them.</p>
              <div className="mt-7 flex items-center gap-2 text-sm font-medium text-primary"><ShieldCheck className="size-4" /> Database-level ownership policies included</div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { name: "Next.js", text: "Interface & server logic", icon: Layers3 },
                { name: "Supabase Auth", text: "Secure account sessions", icon: ShieldCheck },
                { name: "PostgreSQL", text: "Reliable relational data", icon: Database },
              ].map(({ name, text, icon: Icon }, index) => (
                <div key={name} className="glass-panel-soft glass-hover rounded-2xl p-5 transition-colors">
                  <div className="mb-9 flex items-center justify-between"><Icon className="size-5 text-primary" /><span className="text-xs text-white/30">0{index + 1}</span></div>
                  <p className="font-semibold text-white">{name}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8 lg:px-12">
          <div className="glass-panel-strong relative overflow-hidden rounded-[30px] px-7 py-10 sm:px-12 sm:py-12">
            <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-40 h-[400px] w-[400px] rounded-full bg-primary/10 blur-[90px]" />
            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div><div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary"><Activity className="size-4" /> GymPulse fitness workspace</div><h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Your progress has a place to live.</h2><p className="mt-3 max-w-lg text-sm leading-6 text-[#A6B4AD]">Sign in to your private training dashboard for workout logging, measurable goals, exercise progress, and reports. Your data stays tied to your account.</p></div>
              <Button asChild variant="secondary" className="shrink-0"><Link href="/login">Open your workspace <ArrowUpRight className="size-4" /></Link></Button>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-white/[0.07] py-8"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-5 text-xs text-muted-foreground sm:flex-row sm:px-8 lg:px-12"><p>© 2026 GymPulse. Academic project for Batangas State University.</p><p>Your account. Your workouts. Your progress.</p></div></footer>
    </div>
  );
}
