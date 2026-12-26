'use strict';

export function createDeliveryState({ travelTime = 25 } = {}) {
  return {
    progress: 0,
    travelTime,
    won: false,
  };
}

export function updateDeliveryState(state, dt, cups) {
  if (state.won) return state;
  state.progress = Math.min(1, state.progress + dt / state.travelTime);
  if (state.progress >= 1 && cups.some(c => c.status === 'onTray')) {
    state.won = true;
  }
  return state;
}

export function resetDeliveryState(state) {
  state.progress = 0;
  state.won = false;
}
