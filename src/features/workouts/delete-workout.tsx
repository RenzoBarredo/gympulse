'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
export function DeleteWorkout({ id }: { id: string }) {
  const router = useRouter(); const [busy,setBusy] = useState(false); const [error,setError]=useState('');
  async function remove() {
    if (!window.confirm('Delete this workout and all its sets? This cannot be undone.')) return;
    setBusy(true);setError('');
    try { const r = await fetch(`/api/workouts/${id}`,{method:'DELETE'}); const result = await r.json(); if(!r.ok) throw new Error(result.error||'Delete failed'); toast.success('Workout deleted'); if(result.goalWarning) toast.warning(`Goal history sync issue: ${result.goalWarning}`); router.refresh(); }
    catch(e){setError(e instanceof Error?e.message:'Could not delete');} finally{setBusy(false);}
  }
  return <span className="inline-flex flex-col"><button disabled={busy} onClick={remove} className="inline-flex items-center gap-1 rounded-lg border border-red-400/20 px-3 py-2 text-sm text-red-300 hover:bg-red-400/10 disabled:opacity-50"><Trash2 className="size-3.5"/>{busy?'Deleting…':'Delete'}</button>{error && <span role="alert" className="max-w-40 text-xs text-red-300">{error}</span>}</span>;
}
