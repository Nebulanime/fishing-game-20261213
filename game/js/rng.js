/**
 * Deterministic seeded random utilities for Glasswater Ledger.
 * Uses Mulberry32 so shot modes and reproducible water ambience stay consistent.
 */

export function hashStringSeed(label) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < label.length; i += 1) {
    h ^= label.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createSeededRng(seedInput = 20261213) {
  let state = (typeof seedInput === 'string' ? hashStringSeed(seedInput) : seedInput) >>> 0;
  if (state === 0) state = 0x9e3779b9;

  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function range(min, max) {
    return min + next() * (max - min);
  }

  function int(min, maxInclusive) {
    return Math.floor(range(min, maxInclusive + 1));
  }

  function pick(items) {
    if (!items || items.length === 0) return null;
    return items[Math.floor(next() * items.length)];
  }

  function weightedPick(entries) {
    let total = 0;
    for (let i = 0; i < entries.length; i += 1) {
      total += Math.max(0, entries[i].weight || 0);
    }
    if (total <= 0) return entries.length ? entries[0].item : null;
    let roll = next() * total;
    for (let i = 0; i < entries.length; i += 1) {
      roll -= Math.max(0, entries[i].weight || 0);
      if (roll <= 0) return entries[i].item;
    }
    return entries[entries.length - 1].item;
  }

  return {
    next,
    range,
    int,
    pick,
    weightedPick,
  };
}

export function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}
