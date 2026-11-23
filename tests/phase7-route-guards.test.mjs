import test from 'node:test';
import assert from 'node:assert/strict';
import { isProtectedWorkspacePath } from '../src/lib/supabase/route-guards.ts';

test('workspace pages and nested edit routes require authentication', () => {
  for (const path of [
    '/dashboard', '/dashboard/', '/workouts', '/workouts/new',
    '/workouts/123/edit', '/goals', '/profile', '/progress',
    '/insights', '/reports', '/network', '/network/',
  ]) assert.equal(isProtectedWorkspacePath(path), true, path);
});

test('public pages and API routes are not intercepted by the workspace redirect', () => {
  for (const path of [
    '/', '/login', '/signup', '/setup', '/roadmap', '/forgot-password',
    '/auth/callback', '/api/health', '/api/workouts',
    '/api/reports/workouts', '/dashboard-public', '/workouts-archive',
  ]) assert.equal(isProtectedWorkspacePath(path), false, path);
});
