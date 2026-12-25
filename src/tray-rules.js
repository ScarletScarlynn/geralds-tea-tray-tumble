'use strict';

export function createTrayState({ cupCount = 1, trayHalfWidth = 70, catchWindow = 0.6, tiltResponse = 6, slideAccel = 40, friction = 2.5 } = {}) {
  return {
    tilt: 0,
    targetTilt: 0,
    cups: Array.from({ length: cupCount }, (_, i) => ({
      id: i,
      x: 0,
      y: 0,
      vx: 0,
      status: 'onTray',
      fallTimer: 0,
    })),
    catches: 0,
    spills: 0,
    catchWindow,
    trayHalfWidth,
    tiltResponse,
    slideAccel,
    friction,
  };
}

export function setTargetTilt(state, value) {
  state.targetTilt = Math.max(-1, Math.min(1, value));
}

export function updateTrayState(state, dt) {
  const safeDt = Math.min(dt, 0.05);
  const events = [];

  const alpha = 1 - Math.exp(-state.tiltResponse * safeDt);
  state.tilt += (state.targetTilt - state.tilt) * alpha;

  for (const cup of state.cups) {
    if (cup.status === 'onTray') {
      cup.vx += state.tilt * state.slideAccel * safeDt;
      cup.vx *= Math.exp(-state.friction * safeDt);
      cup.x += cup.vx * safeDt;

      if (Math.abs(cup.x) > state.trayHalfWidth) {
        cup.status = 'falling';
        cup.fallTimer = 0;
        cup.vx = state.tilt * 50;
        events.push({ type: 'fell', cupId: cup.id });
      }
    } else if (cup.status === 'falling') {
      cup.fallTimer += safeDt;
      if (cup.fallTimer > 1.2) {
        cup.status = 'spilled';
        state.spills += 1;
        events.push({ type: 'spilled', cupId: cup.id });
      }
    }
  }

  return events;
}

export function catchFallingCup(state, cupId) {
  const cup = state.cups.find(c => c.id === cupId);
  if (!cup || cup.status !== 'falling') return { caught: false };
  if (cup.fallTimer <= state.catchWindow) {
    cup.status = 'onTray';
    cup.x = 0;
    cup.y = 0;
    cup.vx = 0;
    state.catches += 1;
    return { caught: true, cupId };
  }
  return { caught: false };
}

export function resetTray(state) {
  state.tilt = 0;
  state.targetTilt = 0;
  for (const cup of state.cups) {
    cup.x = 0;
    cup.y = 0;
    cup.vx = 0;
    cup.status = 'onTray';
    cup.fallTimer = 0;
  }
}
