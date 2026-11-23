import { Activity, ArrowUpRight, BarChart3, CalendarDays, Dumbbell, LockKeyhole, Target } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

const previewMetrics = [
  { label: "Workouts", icon: Dumbbell },
  { label: "Training volume", icon: BarChart3 },
  { label: "Active goals", icon: Target },
] as const;

export function WorkspacePreview() {
  return (
    <div className="relative w-full max-w-[560px] lg:ml-auto">
      <div aria-hidden="true" className="absolute -inset-6 -z-10 rounded-full bg-primary/[0.09] blur-[90px]" />
      <Card className="glass-panel-strong relative overflow-hidden rounded-[29px] p-4 shadow-[0_30px_95px_rgba(0,0,0,.38)] sm:p-6">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full bg-[#6ef1ad]/[.065] blur-[76px]"/>
        <div className="flex items-start justify-between gap-4 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Activity className="size-5" /></div>
            <div>
              <p className="text-[13px] font-semibold text-white">Personal workspace</p>
              <p className="text-[11px] text-muted-foreground">Fitness data, all in one place</p>
            </div>
          </div>
          <Badge className="whitespace-nowrap border-white/10 bg-white/5 text-muted-foreground">Interface preview</Badge>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {previewMetrics.map(({ label, icon: Icon }) => (
            <div key={label} className="min-w-0 rounded-2xl border border-white/[0.075] bg-white/[0.05] px-3 py-3.5">
              <Icon className="mb-4 size-4 text-primary/75" aria-hidden="true" />
              <p className="text-2xl font-semibold leading-none tracking-tight text-white/70">—</p>
              <p className="mt-2 truncate text-[10px] text-muted-foreground sm:text-[11px]">{label}</p>
            </div>
          ))}
        </div>

        <div className="mt-3 rounded-2xl border border-white/[0.075] bg-[#101f17]/80 px-4 pb-5 pt-4">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-[13px] font-semibold text-white">Training activity</h3>
              <p className="mt-1 text-[11px] text-muted-foreground">Weekly performance overview</p>
            </div>
            <CalendarDays className="size-4 text-muted-foreground" />
          </div>
          <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-xl border border-dashed border-white/10">
            <div aria-hidden="true" className="absolute inset-0 activity-grid" />
            <div className="relative z-10 flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-[#14271c]/95 px-5 py-3 text-center shadow-xl">
              <BarChart3 className="size-5 text-primary" />
              <p className="text-[11px] font-medium text-white">Real activity will appear here</p>
              <p className="text-[10px] text-muted-foreground">Your records — once you sign in</p>
            </div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.075] bg-white/[0.035] px-3 py-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#78E4BD]/10 text-[#78E4BD]"><LockKeyhole className="size-4" /></span>
            <div className="min-w-0"><p className="text-xs font-semibold text-white">Private records</p><p className="truncate text-[10px] text-muted-foreground">RLS policies included</p></div>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.075] bg-white/[0.035] px-3 py-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><ArrowUpRight className="size-4" /></span>
            <div className="min-w-0"><p className="text-xs font-semibold text-white">Goal tracking</p><p className="truncate text-[10px] text-muted-foreground">Your personal milestones</p></div>
          </div>
        </div>
      </Card>
      <div className="absolute -bottom-4 -left-4 hidden items-center gap-2 rounded-xl border border-white/10 bg-[#1a3023] px-3.5 py-2.5 text-[11px] font-medium text-white shadow-2xl sm:flex"><span className="size-2 animate-pulse rounded-full bg-primary" /> Built for your training data</div>
    </div>
  );
}
