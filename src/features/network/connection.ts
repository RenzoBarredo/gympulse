export type HealthResponse = {
  web?: string;
  configuration?: string;
  auth?: string;
  database?: string;
  schema?: string;
};
export type HealthState = 'checking' | 'ready' | 'signed-out' | 'unavailable' | 'missing';

/** A green 'connected' badge is only permitted when signed-in database verification succeeds. */
export function classifyHealthResponse(ok: boolean, data: HealthResponse): Exclude<HealthState, 'checking'> {
  if (data.configuration === 'missing') return 'missing';
  if (ok && data.web === 'ok' && data.auth === 'authenticated' && data.database === 'reachable' && data.schema === 'ready') return 'ready';
  if (ok && data.auth === 'sign_in_required') return 'signed-out';
  return 'unavailable';
}
