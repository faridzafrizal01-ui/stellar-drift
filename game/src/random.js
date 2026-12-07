// Stellar Drift — a small seeded random source, so the sky and the worlds
// look the same on every run and every screenshot is reproducible.

export function makeRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A value in [min, max) from a random source.
export function range(rand, min, max) {
  return min + rand() * (max - min);
}

// One of the items, picked by a random source.
export function pick(rand, items) {
  return items[Math.floor(rand() * items.length)];
}
