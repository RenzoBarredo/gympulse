// Small, independently testable safeguards for the Express networking layer.
export function parseBearerAuthorization(header) {
  if (typeof header !== 'string') return null;
  const match = /^Bearer\s+([^\s]+)$/i.exec(header);
  return match ? match[1] : null;
}
export function isBaseSupabaseUrl(url) {
  return typeof url === 'string' && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url);
}
