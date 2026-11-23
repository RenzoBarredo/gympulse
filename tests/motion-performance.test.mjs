import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

test('page and card entrance animations avoid repaint-heavy filter animation', () => {
  const motion = read('src/components/ui/motion-system.tsx');
  assert.ok(!/filter:\s*['\"]blur\(/.test(motion));
  assert.match(motion, /opacity:\s*0,\s*y:/);
  assert.match(motion, /scaleX:\s*safeValue\s*\/\s*100/);
});

test('page navigation coordinates exit and enter animations', () => {
  const nav = read('src/components/app/workspace-nav.tsx');
  assert.match(nav, /AnimatePresence mode="wait" initial=\{false\}/);
  assert.match(nav, /key=\{pathname\}/);
  assert.match(nav, /exit=\{reduced/);
});

test('training card carousel avoids animated blur and rotates', () => {
  const deck = read('src/components/app/athlete-card-deck.tsx');
  assert.match(deck, /AnimatePresence mode="popLayout"/);
  assert.ok(!deck.includes('rotateY:'));
  assert.ok(!deck.includes("filter:'blur("));
});
