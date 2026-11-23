'use client';
import { useState, type FormEvent } from 'react';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
export type ProfileData = { full_name:string; student_number:string|null; university:string; program:string|null; year_level:number|null };
export function ProfileForm({initial}:{initial:ProfileData}){
  const [form,setForm]=useState(initial);const [busy,setBusy]=useState(false);const [notice,setNotice]=useState('');const [error,setError]=useState('');
  async function save(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setNotice('');setError('');
    try{const supabase=createClient();const { data: claims, error: authError }=await supabase.auth.getClaims();if(authError||!claims?.claims?.sub)throw new Error('Sign in again');
      const {error}=await supabase.from('profiles').update({full_name:form.full_name.trim(),student_number:form.student_number||null,university:form.university.trim(),program:form.program||null,year_level:form.year_level||null}).eq('id',claims.claims.sub);
      if(error)throw error;setNotice('Profile saved successfully.');toast.success('Profile updated');
    }catch(err){setError(err instanceof Error?err.message:'Save failed');}finally{setBusy(false);}
  }
  return <form onSubmit={save} className="glass-panel mt-8 grid gap-5 rounded-2xl p-6 sm:grid-cols-2 sm:p-8">
    {([{key:'full_name',title:'Full name',required:true},{key:'student_number',title:'Student number (optional)'},{key:'university',title:'University',required:true},{key:'program',title:'Program / course'}] as const).map(item=><label key={item.key} className="text-sm text-white">{item.title}<input className="form-input mt-2" required={'required' in item ? item.required : false} maxLength={120} value={form[item.key]||''} onChange={e=>setForm(v=>({...v,[item.key]:e.target.value}))}/></label>)}
    <label className="text-sm text-white">Year level<select className="form-input mt-2" value={form.year_level||''} onChange={e=>setForm(v=>({...v,year_level:e.target.value?Number(e.target.value):null}))}><option value="">Prefer not to say</option>{[1,2,3,4,5,6].map(v=><option key={v} value={v}>{v}</option>)}</select></label>
    <div className="col-span-full space-y-3">{error&&<p className="text-sm text-red-300" role="alert">{error}</p>}{notice&&<p className="text-sm text-primary" role="status">{notice}</p>}<button disabled={busy} className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-[#10200b] disabled:opacity-50">{busy?'Saving…':'Save profile'}</button></div>
  </form>;
}
