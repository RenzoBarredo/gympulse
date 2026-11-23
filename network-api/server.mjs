/**
 * GymPulse Network Technology API — genuine Express 5 + Supabase gateway.
 * Run with: npm run dev:network (uses local .env.local with Node 22).
 * Browser checks enter on localhost:3000 through Next.js's same-origin rewrite.
 * Exercise and workout queries require a verified student JWT and honor RLS.
 */
import express from 'express';
import { createClient } from '@supabase/supabase-js';
import { performance } from 'node:perf_hooks';
import { randomUUID } from 'node:crypto';
import { isBaseSupabaseUrl, parseBearerAuthorization } from './policy.mjs';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));
const port = Number(process.env.PORT || process.env.NETWORK_API_PORT || 4100);
const host = process.env.NETWORK_API_HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1');
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const validConfig = Boolean(isBaseSupabaseUrl(supabaseUrl) && supabaseKey?.startsWith('sb_publishable_'));
const clientOptions = { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } };
const db = validConfig ? createClient(supabaseUrl, supabaseKey, clientOptions) : null;

// Real HTTP observability: per-request ID, elapsed time, and no shared cache.
app.use((req, res, next) => {
  const startedAt = performance.now();
  const requestId = randomUUID();
  res.set('X-Request-ID', requestId);
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Cache-Control', 'no-store');
  res.on('finish', () => {
    const duration = (performance.now() - startedAt).toFixed(1);
    console.info(`[GymPulse Express] ${req.method} ${req.path} -> ${res.statusCode} (${duration} ms) request=${requestId}`);
  });
  next();
});

async function verifiedRequester(req) {
  if (!db) return { error: 'Database not configured', status: 503 };
  const token = parseBearerAuthorization(req.get('Authorization') || '');
  if (!token) return { error: 'Authentication required', status: 401 };
  try {
    const { data: { user }, error } = await db.auth.getUser(token);
    if (error || !user) return { error: 'Invalid or expired session', status: 401 };
    const owned = createClient(supabaseUrl, supabaseKey, {
      ...clientOptions,
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    return { user, owned };
  } catch { return { error: 'Authentication service unavailable', status: 503 }; }
}

// Liveness does not pretend the database is accessible anonymously. Real DB
// checks are the authenticated /exercises and /account routes below.
app.get('/api/nt/status', (_req, res) => res.json({
  service: 'gympulse-express', express: 'online',
  database: 'authenticated_check_required',
  checkedAt: new Date().toISOString(),
}));

app.get('/api/nt/exercises', async (req, res) => {
  const auth = await verifiedRequester(req);
  if ('error' in auth) return res.status(auth.status).json({ error: auth.error });
  const startedAt = performance.now();
  try {
    const { count, error } = await auth.owned.from('exercises').select('id', { count: 'exact', head: true }).eq('is_public', true);
    if (error) return res.status(503).json({ error: 'Exercise catalogue temporarily unavailable' });
    return res.json({ count, source: 'Supabase PostgreSQL (authenticated RLS)', elapsedMs: Math.round(performance.now() - startedAt) });
  } catch { return res.status(503).json({ error: 'Exercise catalogue request failed' }); }
});

app.get('/api/nt/account', async (req, res) => {
  const auth = await verifiedRequester(req);
  if ('error' in auth) return res.status(auth.status).json({ error: auth.error });
  try {
    const { count, error } = await auth.owned.from('workouts').select('id', { count: 'exact', head: true }).eq('user_id', auth.user.id);
    if (error) return res.status(503).json({ error: 'Workout statistics unavailable' });
    return res.json({ authenticated: true, workoutCount: count, source: 'Supabase Auth + RLS' });
  } catch { return res.status(503).json({ error: 'Workout statistics request failed' }); }
});

app.use('/api/nt', (_req, res) => res.status(404).json({ error: 'Unknown network API route' }));
app.use((error, _req, res, _next) => {
  console.error('[GymPulse Express] Unhandled request error:', error?.message || 'Unknown error');
  if (!res.headersSent) res.status(500).json({ error: 'Internal API error' });
});

if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid NETWORK_API_PORT');
app.listen(port, host, () => {
  console.log(`GymPulse Node.js/Express API listening on http://${host}:${port}`);
  if (!validConfig) console.warn('Supabase is not configured; DB diagnostics will report unavailable.');
});
