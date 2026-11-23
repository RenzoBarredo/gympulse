import test from 'node:test';
import assert from 'node:assert/strict';
import { wrongOrigin } from '../src/features/security/request-policy.ts';

function request(origin, fetchSite) {
  const headers = new Headers();
  if (origin !== null) headers.set('origin', origin);
  if (fetchSite !== null) headers.set('sec-fetch-site', fetchSite);
  return new Request('https://gympulse.example.com/api/workouts', { method: 'POST', headers });
}
test('accepts legitimate same-origin browser mutations', () => {
  assert.equal(wrongOrigin(request('https://gympulse.example.com', 'same-origin')), false);
});
test('rejects cross-origin browser mutations', () => {
  assert.equal(wrongOrigin(request('https://other.example.com', 'cross-site')), true);
  assert.equal(wrongOrigin(request('http://gympulse.example.com', 'same-site')), true);
});
test('rejects malformed origin and fetch metadata cross-site', () => {
  assert.equal(wrongOrigin(request('not a URL', null)), true);
  assert.equal(wrongOrigin(request(null, 'cross-site')), true);
});
test('allows tools without browser-specific headers; authentication remains mandatory', () => {
  assert.equal(wrongOrigin(request(null, null)), false);
});
