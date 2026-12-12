// seeded-random.js — deterministic RNG so every run (and screenshot) can be replayed from its seed.
export function hashSeedText(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function makeSeededRandom(seed) {
  let state = (typeof seed === 'string' ? hashSeedText(seed) : seed >>> 0) || 2654435769;
  const next = () => { // mulberry32
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle: (arr) => {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
    sample: (arr, n) => {
      const pool = [...arr]; const out = [];
      while (out.length < n && pool.length) out.push(pool.splice(Math.floor(next() * pool.length), 1)[0]);
      return out;
    },
    get state() { return state; },
    set state(v) { state = v >>> 0; },
  };
}
export function dailySeedText(date = new Date()) {
  return `daily-${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}
