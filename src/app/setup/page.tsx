import Link from 'next/link';
import { Database, ArrowLeft, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { hasSupabaseConfig } from '@/lib/supabase/config';
export default function SetupPage() {
  const configured = hasSupabaseConfig();
  return <main className="page-background min-h-screen px-5 py-16">
    <div className="mx-auto max-w-2xl">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-white"><ArrowLeft className="size-4"/> Home</Link>
      <div className="glass-panel mt-10 rounded-3xl p-8 sm:p-10">
        <Database className="mb-6 size-10 text-primary" />
        <h1 className="text-3xl font-bold text-white">Connect GymPulse to Supabase</h1>
        <p className="mt-4 leading-7 text-muted-foreground">GymPulse never substitutes fake data for the database. Authentication and workout records need a Supabase project and the included SQL migrations.</p>
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm">{configured ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary"/> : <ShieldAlert className="mt-0.5 size-5 shrink-0 text-yellow-300"/>}<span>{configured ? 'Supabase environment values are present. Check /api/health to verify that the database schema is reachable.' : 'Supabase environment values are missing. Add the required project URL and publishable key to .env.local.'}</span></div>
        <ol className="mt-8 list-decimal space-y-4 pl-5 text-sm leading-7 text-[#D1D9E4]">
          <li>Create a free project at <a className="text-primary underline" href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">supabase.com/dashboard</a>.</li>
          <li>For a new Supabase project only, run all three numbered SQL files in <code>supabase/migrations</code> in order. If you already ran them, do not rerun them.</li>
          <li>Find the project URL and publishable key in Project Settings → API Keys.</li>
          <li>Paste those values into <code>.env.local</code> using the names in <code>.env.example</code>. Never use a service-role or secret key.</li>
          <li>In Authentication → URL Configuration, add <code>http://localhost:3000</code> as Site URL and permit <code>http://localhost:3000/**</code> as a redirect URL.</li>
          <li>Restart <code>npm run dev</code>, then visit <code>/api/health</code>.</li>
        </ol>
        <p className="mt-6 text-sm text-muted-foreground">For reliable email confirmation and recovery links, see the README for the required email templates.</p>
        <div className="mt-8 flex gap-3"><Link className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-[#10200b]" href="/login">Try sign in</Link><Link className="rounded-xl border border-white/15 px-5 py-3 text-sm text-white" href="/api/health">Connection check</Link></div>
      </div>
    </div>
  </main>;
}
