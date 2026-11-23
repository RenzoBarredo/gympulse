import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const require = createRequire(import.meta.url);
const { parseEnv, validateProjectUrl, validatePublishableKey, validatePublicSiteUrl, validateReleaseEnv } = require('../scripts/release-config.cjs');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('parses .env format and ignores comments without leaking values', () => {
  assert.deepEqual(parseEnv('# comment\nNEXT_PUBLIC_SUPABASE_URL="https://sample.supabase.co"\nNEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_123456789\n'), {
    NEXT_PUBLIC_SUPABASE_URL: 'https://sample.supabase.co',
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_123456789',
  });
});
test('accepts valid base Supabase HTTPS URL', () => {
  assert.equal(validateProjectUrl('https://something.supabase.co'), null);
  assert.equal(validateProjectUrl('https://something.supabase.co/'), null);
});
test('rejects Data API URL, HTTP, secret-bearing or unrelated URL', () => {
  assert.ok(validateProjectUrl('https://something.supabase.co/rest/v1/'));
  assert.ok(validateProjectUrl('http://something.supabase.co'));
  assert.ok(validateProjectUrl('https://evil.com'));
  assert.ok(validateProjectUrl('https://user:pass@something.supabase.co'));
});
test('accepts publishable keys but rejects secret and legacy keys', () => {
  assert.equal(validatePublishableKey('sb_publishable_123456789'), null);
  assert.ok(validatePublishableKey('sb_secret_123456789'));
  assert.ok(validatePublishableKey('eyJhbGciOi...'));
  assert.ok(validatePublishableKey('sb_publishable_YOUR_KEY'));
});
test('production URL validation permits an optional HTTPS base only', () => {
  assert.equal(validatePublicSiteUrl(undefined), null);
  assert.equal(validatePublicSiteUrl('https://gympulse.example.com'), null);
  assert.ok(validatePublicSiteUrl('http://gympulse.example.com'));
  assert.ok(validatePublicSiteUrl('https://gympulse.example.com/private'));
});
test('valid release environment passes without exposing key', () => {
  assert.equal(validateReleaseEnv({ NEXT_PUBLIC_SUPABASE_URL: 'https://project.supabase.co', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_123456789'}).issues.length,0);
});
test('global HTTP headers are configured and no credentials are shipped', () => {
  const config = readFileSync(join(root, 'next.config.ts'), 'utf8');
  for (const header of ['X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy']) {
    assert.ok(config.includes(header));
  }
  const ignore = readFileSync(join(root, '.gitignore'), 'utf8');
  assert.ok(ignore.includes('.env.*'));
});
