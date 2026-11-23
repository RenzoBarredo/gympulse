import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { getSupabaseConfig } from './config';
import { isProtectedWorkspacePath } from './route-guards';

export async function updateSession(request: NextRequest) {
  const { url, key } = getSupabaseConfig();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() { return request.cookies.getAll(); },
      setAll(items, headers) {
        items.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        items.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        if (headers) {
          for (const [name, value] of Object.entries(headers)) {
            if (value) response.headers.set(name, value);
          }
        }
      },
    },
  });

  // Verify tokens and refresh cookies before deciding whether to redirect.
  // Streaming redirects in Server Components may return HTTP 200; an early
  // Proxy redirect yields HTTP 307 for anonymous workspace requests.
  const { data, error } = await supabase.auth.getClaims();
  if (isProtectedWorkspacePath(request.nextUrl.pathname) && (error || !data?.claims?.sub)) {
    const redirect = NextResponse.redirect(new URL('/login', request.url));
    // Preserve any cookie updates made during session verification/refresh.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    redirect.headers.set('Cache-Control', 'private, no-store');
    return redirect;
  }

  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}
