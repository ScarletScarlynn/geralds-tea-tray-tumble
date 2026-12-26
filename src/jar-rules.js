'use strict';

export function createJarState({ maxEntries = 20 } = {}) {
  return {
    entries: [],
    maxEntries,
  };
}

export function addEntry(jar, type, message) {
  if (!jar || typeof type !== 'string' || typeof message !== 'string') {
    throw new Error('addEntry requires a jar state, type, and message');
  }
  jar.entries.push({ type, message });
  if (jar.entries.length > jar.maxEntries) {
    jar.entries.shift();
  }
  return jar;
}

export function getSilliestEntries(jar, count = 3) {
  const scores = {
    spill: 3,
    fall: 2,
    catch: 2,
    win: 1,
    restart: 0,
  };
  const sorted = [...jar.entries].sort((a, b) => {
    const scoreA = scores[a.type] || 0;
    const scoreB = scores[b.type] || 0;
    return scoreB - scoreA;
  });
  return sorted.slice(0, count);
}
