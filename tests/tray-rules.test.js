'use strict';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTrayState, setTargetTilt, updateTrayState, catchFallingCup, resetTray } from '../src/tray-rules.js';

test('initial state has balanced tray and one cup', () => {
  const state = createTrayState();
  assert.equal(state.tilt, 0);
  assert.equal(state.targetTilt, 0);
  assert.equal(state.cups.length, 1);
  assert.equal(state.cups[0].status, 'onTray');
});

test('tilt approaches target over time', () => {
  const state = createTrayState();
  setTargetTilt(state, 1);
  for (let i = 0; i < 20; i++) updateTrayState(state, 0.1);
  assert.ok(state.tilt > 0.9);
});

test('cup slides with tilt and falls beyond tray edge', () => {
  const state = createTrayState({ trayHalfWidth: 20, slideAccel: 100, friction: 0 });
  setTargetTilt(state, 1);
  let fellEvent = null;
  for (let i = 0; i < 120; i++) {
    const events = updateTrayState(state, 0.05);
    const fell = events.find(e => e.type === 'fell');
    if (fell) {
      fellEvent = fell;
      break;
    }
  }
  assert.ok(fellEvent, 'cup should fall off tray');
  assert.equal(state.cups[0].status, 'falling');
});

test('catch falling cup within catch window returns it to tray', () => {
  const state = createTrayState({ trayHalfWidth: 20, slideAccel: 100, friction: 0, catchWindow: 0.5 });
  setTargetTilt(state, 1);
  let fell = false;
  for (let i = 0; i < 100; i++) {
    const events = updateTrayState(state, 0.05);
    if (events.some(e => e.type === 'fell')) {
      fell = true;
      break;
    }
  }
  assert.ok(fell);
  const result = catchFallingCup(state, 0);
  assert.equal(result.caught, true);
  assert.equal(state.cups[0].status, 'onTray');
  assert.equal(state.cups[0].x, 0);
  assert.equal(state.catches, 1);
});

test('catch after window fails and eventually spills', () => {
  const state = createTrayState({ trayHalfWidth: 20, slideAccel: 100, friction: 0, catchWindow: 0.1 });
  setTargetTilt(state, 1);
  let fell = false;
  for (let i = 0; i < 100; i++) {
    const events = updateTrayState(state, 0.05);
    if (events.some(e => e.type === 'fell')) {
      fell = true;
      break;
    }
  }
  assert.ok(fell);
  for (let i = 0; i < 3; i++) updateTrayState(state, 0.05);
  const result = catchFallingCup(state, 0);
  assert.equal(result.caught, false);
  for (let i = 0; i < 60; i++) updateTrayState(state, 0.05);
  assert.equal(state.cups[0].status, 'spilled');
  assert.equal(state.spills, 1);
});

test('resetTray restores balanced state', () => {
  const state = createTrayState();
  setTargetTilt(state, -0.8);
  updateTrayState(state, 0.1);
  state.cups[0].x = 30;
  resetTray(state);
  assert.equal(state.tilt, 0);
  assert.equal(state.targetTilt, 0);
  assert.equal(state.cups[0].x, 0);
  assert.equal(state.cups[0].status, 'onTray');
});
