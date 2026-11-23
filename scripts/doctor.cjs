const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const exists = file => fs.existsSync(path.join(root,file));
function check(file, description){console.log(`${exists(file)?'OK':'MISSING'} ${description}`);}
console.log('GymPulse environment check');
console.log('Node.js:',process.version);
check('package.json','package.json');
check('supabase/migrations/202611210001_init_gympulse.sql','tables + RLS migration');
check('supabase/migrations/202611210002_seed_public_exercises.sql','public exercise catalog');
check('supabase/migrations/202611210003_workout_statistics.sql','dashboard stats RPC');
const env = exists('.env.local') ? fs.readFileSync(path.join(root,'.env.local'),'utf8') : '';
const has = key => new RegExp(`^${key}=(.+)$`,'m').test(env);
console.log('Local environment file:',exists('.env.local')?'present':'missing');
console.log('Supabase URL:',has('NEXT_PUBLIC_SUPABASE_URL')?'set':'not set');
console.log('Publishable key:',has('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY')?'set':'not set');
console.log('Note: this does not test a live connection. Run /api/health after dev server starts.');
