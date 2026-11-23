import test from 'node:test';
import assert from 'node:assert/strict';
import { isBaseSupabaseUrl, parseBearerAuthorization } from '../network-api/policy.mjs';

test('Express rejects missing, malformed or non-Bearer authorization', () => {
  assert.equal(parseBearerAuthorization(), null);
  assert.equal(parseBearerAuthorization('Basic dXNlcjpwYXNz'), null);
  assert.equal(parseBearerAuthorization('Bearer  abc def'), null);
  assert.equal(parseBearerAuthorization('Bearer abc.def.ghi'), 'abc.def.ghi');
});
test('Only HTTPS project base URLs are treated as valid', () => {
  assert.equal(isBaseSupabaseUrl('https://example-123.supabase.co'), true);
  assert.equal(isBaseSupabaseUrl('https://example-123.supabase.co/rest/v1/'), false);
  assert.equal(isBaseSupabaseUrl('http://example-123.supabase.co'), false);
  assert.equal(isBaseSupabaseUrl('https://another-site.com'), false);
});
