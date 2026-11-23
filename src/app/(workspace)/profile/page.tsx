import { ShieldCheck, UserRound } from 'lucide-react';
import { requireUser } from '@/lib/supabase/auth';
import { ProfileForm, type ProfileData } from '@/features/auth/profile-form';
export default async function ProfilePage() {
  const { supabase, userId } = await requireUser();
  const { data, error } = await supabase.from('profiles').select('full_name,student_number,university,program,year_level').eq('id',userId).maybeSingle();
  return <div className="mx-auto max-w-4xl space-y-6"><div><p className="eyebrow">Account settings</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Student profile<span className="text-primary">.</span></h1><p className="mt-3 text-sm text-muted-foreground">Keep your student information current. It is private to your account.</p></div>
    <div className="glass-panel flex flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8"><span className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10"><UserRound className="size-8 text-primary"/></span><div><p className="text-lg font-bold text-white">Your GymPulse identity</p><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Profile updates are saved to your private Supabase record. University enrollment is self-reported and has not been independently verified.</p></div><ShieldCheck className="ml-auto hidden size-6 shrink-0 text-accent sm:block"/></div>
    {error&&<p className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300" role="alert">{error.message}</p>}
    {data?<ProfileForm initial={data as ProfileData}/>:<p className="text-sm text-muted-foreground">Profile information is unavailable. Try signing out and back in or checking the Supabase profile trigger.</p>}
  </div>;
}
