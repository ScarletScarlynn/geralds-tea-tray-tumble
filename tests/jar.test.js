'use strict';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createJarStore } from '../src/jar.js';

function makeStorage(initial = {}) {
  const store = { ...initial };
  return {
    getItem: (key) => store[key] ?? null,
    setItem: (key, value) => { store[key] = value; },
    removeItem: (key) => { delete store[key]; },
    _store: store
  };
}

test('jar starts empty on a fresh day', () => {
  const storage = makeStorage();
  const jar = createJarStore(storage);
  assert.deepEqual(jar.load(), []);
});

test('jar persists entries during the day', () => {
  const storage = makeStorage();
  const jar = createJarStore(storage);
  jar.add({ type: 'catch', text: 'caught a cup' });
  const entries = jar.load();
  assert.equal(entries.length, 1);
  assert.equal(entries[0].type, 'catch');
});

test('jar empties on a new day', () => {
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  const storage = makeStorage({
    'gerald-joint-jar-v1': JSON.stringify({ date: yesterday, entries: [{ type: 'spill' }] })
  });
  const jar = createJarStore(storage);
  assert.deepEqual(jar.load(), []);
});

test('manual clear removes the jar', () => {
  const storage = makeStorage({
    'gerald-joint-jar-v1': JSON.stringify({ date: new Date().toDateString(), entries: [{ type: 'spill' }] })
  });
  const jar = createJarStore(storage);
  jar.clear();
  assert.equal(storage.getItem('gerald-joint-jar-v1'), null);
});
