import { forwardToNetworkApi } from '@/lib/supabase/network-forward';
export const dynamic = 'force-dynamic';
export async function GET() { return forwardToNetworkApi('exercises'); }
