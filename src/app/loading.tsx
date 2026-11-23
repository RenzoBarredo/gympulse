import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="page-background flex min-h-screen items-center justify-center p-6">
      <div aria-label="Loading page" role="status" className="glass-panel w-full max-w-md rounded-2xl p-6">
        <Skeleton className="mb-6 h-6 w-36" />
        <Skeleton className="mb-3 h-12 w-full" />
        <Skeleton className="mb-6 h-12 w-4/5" />
        <Skeleton className="h-32 w-full" />
        <span className="sr-only">Loading GymPulse…</span>
      </div>
    </div>
  );
}
