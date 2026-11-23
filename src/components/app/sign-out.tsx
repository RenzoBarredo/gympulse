'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
export function SignOut() {
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();
  async function exit() {
    setWorking(true); setMessage('');
    const { error } = await createClient().auth.signOut();
    if (error) { setMessage(error.message); setWorking(false); return; }
    router.replace('/login'); router.refresh();
  }
  return <div><button disabled={working} onClick={exit} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted-foreground hover:bg-white/5 hover:text-white disabled:opacity-60"><LogOut className="size-4"/>{working ? 'Signing out…' : 'Sign out'}</button>{message && <p role="alert" className="px-4 text-xs text-red-300">{message}</p>}</div>;
}
