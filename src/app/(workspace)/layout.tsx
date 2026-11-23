import { requireUser } from '@/lib/supabase/auth';
import { WorkspaceShell } from '@/components/app/workspace-nav';

export const dynamic = 'force-dynamic';
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { supabase, userId } = await requireUser();
  const { data: { user } } = await supabase.auth.getUser();
  return <WorkspaceShell email={user?.email || userId}>{children}</WorkspaceShell>;
}
