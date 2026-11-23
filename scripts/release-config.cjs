'use strict';

const fs = require('node:fs');
const path = require('node:path');

function parseEnv(text) {
  const result = {};
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*(?!#)([A-Z][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match) continue;
    let value = match[2];
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    result[match[1]] = value;
  }
  return result;
}

function loadLocalEnv(root) {
  const result = {};
  // Environment variables supplied to the process (e.g. CI/Vercel) take precedence.
  for (const filename of ['.env.local', '.env.production.local']) {
    const file = path.join(root, filename);
    if (fs.existsSync(file)) Object.assign(result, parseEnv(fs.readFileSync(file, 'utf8')));
  }
  return { ...result, ...process.env };
}

function validateProjectUrl(raw) {
  if (!raw) return 'Missing NEXT_PUBLIC_SUPABASE_URL';
  let parsed;
  try { parsed = new URL(raw); } catch { return 'Supabase URL is not a valid URL'; }
  if (parsed.protocol !== 'https:') return 'Supabase URL must use HTTPS';
  if (!parsed.hostname.endsWith('.supabase.co') || parsed.hostname === '.supabase.co') return 'Supabase URL must be a project .supabase.co host';
  if (parsed.username || parsed.password || parsed.port || parsed.search || parsed.hash || parsed.pathname !== '/') return 'Use only the base Supabase URL (no /rest/v1/, query, or credentials)';
  if (/YOUR_|example|placeholder/i.test(raw)) return 'Replace the example Supabase project URL';
  return null;
}

function validatePublishableKey(raw) {
  if (!raw) return 'Missing NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY';
  if (/^sb_secret_|^eyJ/i.test(raw)) return 'Do not use a secret or legacy key in NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY';
  if (!/^sb_publishable_[A-Za-z0-9_-]{8,}$/.test(raw)) return 'Expected a valid sb_publishable_ key, not a placeholder or secret';
  if (/YOUR_|example|placeholder/i.test(raw)) return 'Replace the example publishable key';
  return null;
}

function validatePublicSiteUrl(raw) {
  if (!raw) return null; // optional for current browser-origin redirect strategy
  let url;
  try { url = new URL(raw); } catch { return 'NEXT_PUBLIC_SITE_URL must be a valid URL'; }
  if (url.protocol !== 'https:') return 'Production site URL must use HTTPS';
  if (url.username || url.password || url.search || url.hash || url.pathname !== '/') return 'Use only the base production site URL';
  return null;
}

function validateReleaseEnv(env) {
  const issues = [
    validateProjectUrl(env.NEXT_PUBLIC_SUPABASE_URL),
    validatePublishableKey(env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
    validatePublicSiteUrl(env.NEXT_PUBLIC_SITE_URL),
  ].filter(Boolean);
  const optional = [];
  if (!env.NEXT_PUBLIC_SITE_URL) optional.push('No NEXT_PUBLIC_SITE_URL (optional; set for deployment documentation and canonical URL planning)');
  return { issues, optional };
}

module.exports = { parseEnv, loadLocalEnv, validateProjectUrl, validatePublishableKey, validatePublicSiteUrl, validateReleaseEnv };
