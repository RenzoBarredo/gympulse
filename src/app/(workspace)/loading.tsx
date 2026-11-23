import { Skeleton } from '@/components/ui/skeleton';
export default function WorkspaceLoading() {
  return <div className="animate-pulse space-y-6" role="status" aria-label="Loading training data"><Skeleton className="h-44 w-full rounded-3xl"/><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({length:4},(_,i)=><Skeleton key={i} className="h-36 rounded-2xl"/>)}</div><div className="grid gap-5 xl:grid-cols-2"><Skeleton className="h-80 rounded-3xl"/><Skeleton className="h-80 rounded-3xl"/></div><span className="sr-only">Loading your workout information</span></div>;
}
