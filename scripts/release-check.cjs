'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { loadLocalEnv, validateReleaseEnv } = require('./release-config.cjs');
const root = path.resolve(__dirname, '..');
const env = loadLocalEnv(root);
const { issues, optional } = validateReleaseEnv(env);

const nodeMajor = Number(process.versions.node.split('.')[0]);
if (nodeMajor < 22) issues.push('Node.js 22 LTS or newer is recommended for this Phase 7 release check');
const files = ['package.json','next.config.ts','src/proxy.ts','supabase/migrations/202611210001_init_gympulse.sql','supabase/migrations/202611210002_seed_public_exercises.sql','supabase/migrations/202611210003_workout_statistics.sql'];
for (const file of files) if (!fs.existsSync(path.join(root,file))) issues.push(`Missing required project file: ${file}`);
const ignore = fs.readFileSync(path.join(root,'.gitignore'),'utf8');
if (!ignore.split(/\r?\n/).some(x=>x.trim()==='.env.*')) issues.push('Expected .env.* exclusion in .gitignore');

console.log('GymPulse Phase 7 — local release prerequisites');
console.log(`Node.js: ${process.version}`);
console.log('Supabase project URL:', env.NEXT_PUBLIC_SUPABASE_URL ? 'present' : 'missing');
console.log('Supabase publishable key:', env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ? 'present' : 'missing');
console.log('Production site URL:', env.NEXT_PUBLIC_SITE_URL ? 'present' : 'not set');
for (const warning of optional) console.log('NOTE:', warning);
for (const issue of issues) console.error('FAIL:', issue);
if (issues.length) {
  console.error(`Release prerequisites failed (${issues.length}). No credentials were printed.`);
  process.exitCode = 1;
} else {
  console.log('PASS: Local release prerequisites only. A build, live database checks, and two-account RLS tests are STILL required.');
}
