/** Coarse route protection in Next.js Proxy; individual data access still checks auth and RLS. */
const privateRoutePrefixes = [
  '/dashboard',
  '/workouts',
  '/goals',
  '/insights',
  '/progress',
  '/reports',
  '/profile',
  '/network',
] as const;

export function isProtectedWorkspacePath(pathname: string): boolean {
  return privateRoutePrefixes.some((prefix) =>
    pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
