import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyHealthResponse } from '../src/features/network/connection.ts';

test('only authenticated database and schema checks produce the green connected state', () => {
  assert.equal(classifyHealthResponse(true,{web:'ok',configuration:'present',auth:'authenticated',database:'reachable',schema:'ready'}),'ready');
  assert.equal(classifyHealthResponse(true,{web:'ok',configuration:'present',auth:'authenticated',database:'not_checked',schema:'ready'}),'unavailable');
  assert.equal(classifyHealthResponse(true,{web:'ok',configuration:'present',auth:'authenticated',database:'query_failed',schema:'check_migrations_or_permissions'}),'unavailable');
});

test('anonymous response and missing configuration never claim the backend is connected', () => {
  assert.equal(classifyHealthResponse(true,{web:'ok',configuration:'present',auth:'sign_in_required',database:'not_checked'}),'signed-out');
  assert.equal(classifyHealthResponse(false,{web:'ok',configuration:'missing',auth:'not_checked',database:'not_checked'}),'missing');
  assert.equal(classifyHealthResponse(false,{web:'ok',configuration:'present',auth:'authenticated',database:'reachable',schema:'ready'}),'unavailable');
});
