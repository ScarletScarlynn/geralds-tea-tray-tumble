'use strict';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createJarState, addEntry, getSilliestEntries } from '../src/jar-rules.js';

test('jar starts empty with default max entries', () => {
  const jar = createJarState();
  assert.equal(jar.entries.length, 0);
  assert.equal(jar.maxEntries, 20);
});

test('addEntry stores entries and respects maxEntries', () => {
  const jar = createJarState({ maxEntries: 2 });
  addEntry(jar, 'catch', 'caught cup');
  addEntry(jar, 'spill', 'spilled tea');
  addEntry(jar, 'win', 'delivered');
  assert.equal(jar.entries.length, 2);
  assert.equal(jar.entries[0].type, 'spill');
  assert.equal(jar.entries[1].type, 'win');
});

test('getSilliestEntries returns highest scoring entries first', () => {
  const jar = createJarState();
  addEntry(jar, 'catch', 'nice catch');
  addEntry(jar, 'spill', 'big spill');
  addEntry(jar, 'fall', 'cup fell');
  addEntry(jar, 'win', 'tea time');
  const silliest = getSilliestEntries(jar, 2);
  assert.equal(silliest.length, 2);
  assert.equal(silliest[0].type, 'spill');
  assert.ok(silliest[1].type === 'catch' || silliest[1].type === 'fall');
});
