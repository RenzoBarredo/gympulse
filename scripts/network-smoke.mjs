// Safe, read-only integration smoke test for the actual Node/Express gateway.
const base = process.env.GYMPULSE_BASE_URL || 'http://localhost:3000';
const checks = [
  { path: '/api/nt/status', name: 'Express and Supabase health', expected: 200, body: x => x.express === 'online' && x.database === 'authenticated_check_required' },
  { path: '/api/nt/exercises', name: 'Anonymous exercise catalogue denied by RLS policy', expected: 401, body: x => typeof x.error === 'string' },
  { path: '/api/nt/account', name: 'Anonymous private endpoint denied', expected: 401, body: x => typeof x.error === 'string' },
  { path: '/api/network-identity', name: 'Browser session required by Next.js', expected: 401, body: x => typeof x.error === 'string' },
  { path: '/api/network-catalog', name: 'Anonymous catalogue proxy denied by Next.js', expected: 401, body: x => typeof x.error === 'string' },
];
let failed = 0;
for (const c of checks) {
  try {
    const startedAt = performance.now();
    const response = await fetch(new URL(c.path, base), { redirect: 'manual', signal: AbortSignal.timeout(10000), cache: 'no-store' });
    const json = await response.json();
    const passed = response.status === c.expected && c.body(json);
    console.log(`${passed ? 'PASS' : 'FAIL'} ${c.name} | HTTP ${response.status} | ${Math.round(performance.now() - startedAt)} ms`);
    if (!passed) failed++;
  } catch (error) { console.log(`FAIL ${c.name} | ${error.message}`); failed++; }
}
if (failed) { console.log(`FAIL: ${failed} NT API checks failed`); process.exitCode = 1; }
else console.log('PASS: Express networking checks passed. User-specific account RLS still requires two-account manual verification.');
