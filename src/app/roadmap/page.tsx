import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Circle, Hammer, Info } from "lucide-react";

import { SiteHeader } from "@/components/landing/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Development Roadmap",
  description: "GymPulse development stages, from research through database integration and deployment.",
};

const phases = [
  { number: "01", name: "Research & planning", details: "Architecture, user journeys, database design and reference review.", state: "complete" },
  { number: "02", name: "Project initialization", details: "Next.js scaffold, TypeScript, responsive design tokens, UI primitives and folder structure.", state: "complete" },
  { number: "03", name: "Database & backend", details: "Supabase schema, authentication, RLS and workout persistence; final cross-account checks still required.", state: "complete" },
  { number: "04", name: "Core interface", details: "Responsive glass workspace, authentication screens, charts and navigation.", state: "complete" },
  { number: "05", name: "Working modules", details: "Workout history, exercise progression, measurable goals and analytics.", state: "complete" },
  { number: "06", name: "Integration", details: "Protected API operations, cross-device records, failure handling and CSV exports.", state: "complete" },
  { number: "07", name: "Testing & deployment", details: "Local production build, live account-isolation checks, QA and release signoff.", state: "current" },
] as const;

export default function RoadmapPage() {
  return (
    <div className="page-background min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-5 pb-28 pt-16 sm:px-8 md:pt-24">
        <Link href="/" className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-white"><ArrowLeft className="size-4" /> Back to home</Link>
        <Badge className="mb-5"><Hammer className="size-3" /> Project development plan</Badge>
        <h1 className="max-w-2xl text-4xl font-bold tracking-[-0.055em] text-white sm:text-5xl">From an idea to a <span className="text-primary">working platform.</span></h1>
        <p className="mt-5 max-w-2xl text-sm leading-8 text-muted-foreground sm:text-base">The major modules are implemented. Before a release, validate the live authentication flows, database ownership isolation, production build, accessibility and report exports.</p>
        <div className="mt-8 flex flex-wrap gap-2.5"><span className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-xs font-medium text-primary">Current stage · Phase 7 verification</span><span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-muted-foreground">Do not deploy before live security and build tests</span></div>

        <div className="mt-12 space-y-3">
          {phases.map((phase) => {
            const isCurrent = phase.state === "current";
            const isComplete = phase.state === "complete";
            return (
              <Card key={phase.number} className={`flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6 ${isCurrent ? "border-primary/40 bg-[#17251F]" : "glass-panel"}`}>
                <div className={`flex size-12 shrink-0 items-center justify-center rounded-xl border text-sm font-bold tabular-nums ${isCurrent ? "border-primary/35 bg-primary/15 text-primary" : "border-white/10 bg-white/5 text-muted-foreground"}`}>{phase.number}</div>
                <div className="min-w-0 flex-1"><h2 className="text-[15px] font-semibold text-white">{phase.name}</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">{phase.details}</p></div>
                <span className={`inline-flex items-center gap-2 whitespace-nowrap text-xs font-medium ${isCurrent || isComplete ? "text-primary" : "text-muted-foreground"}`}>
                  {isComplete ? <CheckCircle2 className="size-4" /> : isCurrent ? <Hammer className="size-4" /> : <Circle className="size-4" />}
                  {isComplete ? "Implemented" : isCurrent ? "Verification pending" : "Upcoming"}
                </span>
              </Card>
            );
          })}
        </div>
        <div className="mt-8 flex gap-3 rounded-2xl border border-[#78E4BD]/20 bg-[#78E4BD]/5 p-5 text-sm text-[#A9BCC7]"><Info className="mt-0.5 size-5 shrink-0 text-[#78E4BD]" /><p className="leading-6">The public home-page mockup remains a visual preview. The protected dashboard reads your Supabase workout records and shows an honest error when the database is unavailable.</p></div>
        <div className="mt-9"><Button asChild><Link href="/">Return to GymPulse <ArrowUpRight className="size-4" /></Link></Button></div>
      </main>
    </div>
  );
}
