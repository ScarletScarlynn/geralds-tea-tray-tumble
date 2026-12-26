'use strict';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('index.html has the game canvas', () => {
  assert.ok(html.includes("canvas id='game'"));
});

test('Gerald and tray drawing code is present', () => {
  assert.ok(html.includes('function drawGerald'));
  assert.ok(html.includes('function drawTrayAndCup'));
});

test('input handlers cover mouse, touch, and arrow keys', () => {
  assert.ok(html.includes('pointerdown'));
  assert.ok(html.includes('pointermove'));
  assert.ok(html.includes('keydown'));
  assert.ok(html.includes('arrowleft'));
  assert.ok(html.includes('arrowright'));
});

test('no external scripts or network dependencies', () => {
  assert.ok(!/<script[^>]+src=/.test(html));
  assert.ok(!/https?:\/\//.test(html));
});

test('wobble juice polish hints are present', () => {
  assert.ok(html.includes('drawTippingGlow'));
  assert.ok(html.includes('drawCupHint'));
  assert.ok(html.includes('overscroll-behavior:none'));
});
