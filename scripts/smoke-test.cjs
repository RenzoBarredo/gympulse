'use strict';
// Non-destructive, anonymous HTTP checks against a running GymPulse server.
// Uses Node's fetch; it neither reads passwords nor writes workouts.
const rawBase = process.env.GYMPULSE_BASE_URL || 'http://localhost:3000';
let base;
try { base = new URL(rawBase); } catch { console.error('Invalid GYMPULSE_BASE_URL'); process.exit(1); }
if (!['http:', 'https:'].includes(base.protocol)) { console.error('Only HTTP(S) URLs are supported'); process.exit(1); }
const checks = [
  { path: '/', expected: [200], name: 'Public homepage' },
  { path: '/login', expected: [200], name: 'Sign-in page' },
  { path: '/api/health', expected: [200,503], name: 'Health endpoint (status is diagnostic)' },
  { path: '/dashboard', expected: [302,303,307,308], name: 'Anonymous dashboard redirects' },
  { path: '/api/reports/workouts?from=2026-11-01&to=2026-11-30', expected: [401,503], name: 'Anonymous report export denied' },
];
async function main() {
  let failures = 0;
  console.log(`GymPulse smoke test: ${base.origin}`);
  for (const test of checks) {
    try {
      const response = await fetch(new URL(test.path, base), { redirect: 'manual', signal: AbortSignal.timeout(8000) });
      const good = test.expected.includes(response.status);
      const nosniff = response.headers.get('x-content-type-options') === 'nosniff';
      console.log(`${good && nosniff ? 'PASS' : 'FAIL'} ${test.name}: ${response.status}${nosniff?'':' (missing nosniff header)'}`);
      if (!good || !nosniff) failures++;
      if (test.path==='/api/health') {
        const json = await response.json().catch(()=>null);
        if (!json || json.web!=='ok') { console.log('FAIL: health endpoint did not return expected JSON'); failures++; }
        else console.log(`  Health: config=${json.configuration ?? 'n/a'}, auth=${json.auth ?? 'n/a'}, database=${json.database ?? 'n/a'}`);
      }
    } catch (error) { console.error(`FAIL ${test.name}: ${error.message}`); failures++; }
  }
  console.log(failures ? `FAIL: ${failures} smoke checks failed` : 'PASS: anonymous smoke checks passed. Authenticated RLS/manual tests are still required.');
  if (failures) process.exitCode = 1;
}
main();
