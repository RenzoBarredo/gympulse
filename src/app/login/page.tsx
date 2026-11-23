import { AuthForm } from '@/components/auth/auth-form';
import { hasSupabaseConfig } from '@/lib/supabase/config';
import { redirect } from 'next/navigation';
export default async function Login({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  if (!hasSupabaseConfig()) redirect('/setup');
  const { message } = await searchParams;
  return <AuthForm mode="login" message={message} />;
}
