/** Prevent another website from issuing writes using the student's auth cookies. */
export function wrongOrigin(request: Request): boolean {
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite === 'cross-site') return true;
  const origin = request.headers.get('origin');
  if (!origin) return false; // Non-browser clients may omit Origin; auth and RLS still apply.
  try {
    return new URL(origin).origin !== new URL(request.url).origin;
  } catch {
    return true;
  }
}
