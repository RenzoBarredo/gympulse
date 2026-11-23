import { AuthForm } from '@/components/auth/auth-form';
import { hasSupabaseConfig } from '@/lib/supabase/config';
import { redirect } from 'next/navigation';
export default function ForgotPassword() {
  if (!hasSupabaseConfig()) redirect('/setup');
  return <AuthForm mode="forgot" />;
}
