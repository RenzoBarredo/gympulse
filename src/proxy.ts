import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { hasSupabaseConfig } from '@/lib/supabase/config';
import { isProtectedWorkspacePath } from '@/lib/supabase/route-guards';
import { updateSession } from '@/lib/supabase/proxy';

export async function proxy(request: NextRequest) {
  // When credentials are not configured, keep public routes visible but block
  // workspace pages before the server begins streaming their HTML.
  if (!hasSupabaseConfig()) {
    if (isProtectedWorkspacePath(request.nextUrl.pathname)) {
      const response = NextResponse.redirect(new URL('/setup', request.url));
      response.headers.set('Cache-Control', 'private, no-store');
      return response;
    }
    return NextResponse.next({ request });
  }

  return updateSession(request);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
