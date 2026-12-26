'use strict';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDeliveryState, updateDeliveryState, resetDeliveryState } from '../src/delivery-rules.js';

test('delivery state starts at zero progress and not won', () => {
  const ds = createDeliveryState();
  assert.equal(ds.progress, 0);
  assert.equal(ds.won, false);
});

test('progress advances but does not win until complete with cup on tray', () => {
  const ds = createDeliveryState({ travelTime: 10 });
  const cups = [{ status: 'onTray' }];
  updateDeliveryState(ds, 5, cups);
  assert.ok(ds.progress > 0 && ds.progress < 1);
  assert.equal(ds.won, false);
  updateDeliveryState(ds, 5, cups);
  assert.equal(ds.progress, 1);
  assert.equal(ds.won, true);
});

test('progress reaches one but win does not trigger without intact cup', () => {
  const ds = createDeliveryState({ travelTime: 10 });
  const cups = [{ status: 'spilled' }];
  updateDeliveryState(ds, 10, cups);
  assert.equal(ds.progress, 1);
  assert.equal(ds.won, false);
});

test('win triggers only once and reset works', () => {
  const ds = createDeliveryState({ travelTime: 1 });
  const cups = [{ status: 'onTray' }];
  updateDeliveryState(ds, 1, cups);
  assert.equal(ds.won, true);
  updateDeliveryState(ds, 1, cups);
  assert.equal(ds.won, true);
  resetDeliveryState(ds);
  assert.equal(ds.progress, 0);
  assert.equal(ds.won, false);
});
