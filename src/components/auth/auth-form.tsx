'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Activity, ArrowRight, BarChart3, Dumbbell, LoaderCircle, ShieldCheck, Target } from 'lucide-react';
import { Reveal } from '@/components/ui/motion-system';
import { createClient } from '@/lib/supabase/client';

type Mode = 'login' | 'signup' | 'forgot' | 'reset';
const copy: Record<Mode, { title: string; description: string; button: string }> = {
  login: { title: 'Welcome back.', description: 'Your training history is ready when you are.', button: 'Sign in' },
  signup: { title: 'Create your account.', description: 'Start tracking workouts with your own private workspace.', button: 'Create account' },
  forgot: { title: 'Reset your password.', description: 'We will email you a secure recovery link.', button: 'Send recovery email' },
  reset: { title: 'Choose a new password.', description: 'Use at least 8 characters for your new password.', button: 'Update password' },
};

export function AuthForm({ mode, message }: { mode: Mode; message?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(message || '');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setNotice(''); setBusy(true);
    try {
      const supabase = createClient();
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        router.replace('/dashboard'); router.refresh();
      } else if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(), password,
          options: { data: { full_name: fullName.trim() }, emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (error) throw error;
        if (data.session) { router.replace('/dashboard'); router.refresh(); }
        else setNotice('Check your inbox to confirm your email, then sign in.');
      } else if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/auth/callback` });
        if (error) throw error;
        setNotice('If that email exists, a recovery link has been sent.');
      } else {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setNotice('Password changed successfully. You can now open your dashboard.');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong. Try again.');
    } finally { setBusy(false); }
  }
  const item = copy[mode];
  return (
    <div className="page-background relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12">
      <div aria-hidden="true" className="activity-grid pointer-events-none absolute inset-0 opacity-[.12]"/>
      <div className="relative grid w-full max-w-[1050px] items-stretch gap-6 lg:grid-cols-[1.05fr_.95fr]">
        <Reveal className="hidden lg:flex">
          <div className="glass-panel-strong relative flex h-full min-h-[610px] flex-col justify-between overflow-hidden rounded-[30px] p-10">
            <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-28 size-[550px] rounded-full bg-primary/[.075] blur-[90px]"/>
            <Link href="/" className="relative flex items-center gap-3 text-2xl font-extrabold tracking-tight text-white"><span className="flex size-11 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10"><Activity className="size-6 text-primary"/></span> Gym<span className="-ml-2.5 text-primary">Pulse</span></Link>
            <div className="relative"><p className="eyebrow">Your fitness operating system</p><h2 className="mt-5 max-w-[430px] text-[clamp(2.4rem,3.5vw,3.75rem)] font-extrabold leading-[1.13] tracking-[-.065em] text-white">Progress starts with <span className="text-primary">showing up.</span></h2><p className="mt-5 max-w-sm text-sm leading-7 text-[#a8bbcd]">Your workouts, goals, and personal records — organized in one private training space, built for consistency.</p>
              <div className="mt-9 space-y-3">{[{icon:Dumbbell,label:'Log sets, reps and working weights'},{icon:BarChart3,label:'See your trends and strength progress'},{icon:Target,label:'Stay focused on measurable goals'}].map(({icon:Icon,label})=><div key={label} className="glass-panel-soft flex items-center gap-3 rounded-xl px-4 py-3.5"><Icon className="size-5 text-primary"/><span className="text-sm text-[#dbe6f2]">{label}</span></div>)}</div>
            </div>
            <p className="relative flex items-center gap-2 text-xs text-[#9eafc1]"><ShieldCheck className="size-4 text-primary"/> Private student workout records</p>
          </div>
        </Reveal>
        <Reveal delay={.08} className="flex w-full flex-col justify-center py-4 lg:py-0">
          <Link href="/" className="mb-8 flex items-center justify-center gap-2 text-2xl font-bold text-white lg:hidden"><Activity className="size-7 text-primary"/> Gym<span className="-ml-2 text-primary">Pulse</span></Link>
          <div className="glass-panel rounded-[30px] px-7 py-9 sm:px-10 sm:py-11">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[.16em] text-primary">Student workspace</p>
          <h1 className="text-3xl font-bold tracking-tight text-white">{item.title}</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.description}</p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            {mode === 'signup' && <label className="block text-sm text-white/90">Full name<input className="form-input mt-2" value={fullName} onChange={e=>setFullName(e.target.value)} minLength={2} maxLength={120} required autoComplete="name" placeholder="Juan Dela Cruz" /></label>}
            {mode !== 'reset' && <label className="block text-sm text-white/90">Email address<input className="form-input mt-2" type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email" placeholder="student@example.com" /></label>}
            {mode !== 'forgot' && <label className="block text-sm text-white/90">{mode === 'reset' ? 'New password' : 'Password'}<input className="form-input mt-2" type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={mode === 'login' ? 1 : 8} required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="••••••••" /></label>}
            {error && <div role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</div>}
            {notice && <div role="status" className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-primary">{notice}</div>}
            <button disabled={busy} className="gym-button flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 font-bold text-[#10200b] disabled:opacity-60">{busy ? <LoaderCircle className="size-4 animate-spin"/> : null}{item.button} {!busy && <ArrowRight className="size-4"/>}</button>
          </form>
          <div className="mt-7 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
            {mode === 'login' && <><Link className="hover:text-white" href="/forgot-password">Forgot password?</Link><Link className="text-primary hover:underline" href="/signup">Create an account</Link></>}
            {mode === 'signup' && <Link className="text-primary hover:underline" href="/login">Already registered? Sign in</Link>}
            {mode === 'forgot' && <Link className="text-primary hover:underline" href="/login">Back to sign in</Link>}
            {mode === 'reset' && <><Link className="text-primary hover:underline" href="/dashboard">Go to dashboard</Link><Link className="hover:text-white" href="/login">Sign in</Link></>}
          </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
