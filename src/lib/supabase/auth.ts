import { redirect } from 'next/navigation';
import { hasSupabaseConfig } from './config';
import { createClient } from './server';

export async function requireUser() {
  if (!hasSupabaseConfig()) redirect('/setup');
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) redirect('/login');
  return { supabase, userId: data.claims.sub };
}
