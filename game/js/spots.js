/**
 * 6 mountain-lake harbour spots, 4 tide/daylight phases, palette interpolation,
 * and ecological fish-bite weighting for Glasswater Ledger.
 */

import { SPECIES_LIST } from './species.js';
import { clamp, lerp } from './rng.js';

export const SPOTS = [
  {
    id: 'reed_shallows',
    index: 1,
    name: 'Reed Shallows',
    unlockCost: 0,
    subtitle: 'Sunlit cattails & gravel bars',
    maxDepthMeters: 9,
    lanternCount: 1,
    feature: 'reeds',
    waterTint: { top: '#2b7a78', mid: '#1d5459', deep: '#0e2b33' },
    mountainTint: '#2b4752',
    pierStyle: 'timber',
  },
  {
    id: 'lantern_pier',
    index: 2,
    name: 'Lantern Pier',
    unlockCost: 0,
    subtitle: 'Warm cedar docks & hanging paper lamps',
    maxDepthMeters: 14,
    lanternCount: 4,
    feature: 'lanterns',
    waterTint: { top: '#2b6b84', mid: '#1b445c', deep: '#0c1f30' },
    mountainTint: '#2b3e57',
    pierStyle: 'lantern_dock',
  },
  {
    id: 'glacier_inlet',
    index: 3,
    name: 'Glacier Inlet',
    unlockCost: 120,
    subtitle: 'Meltwater cascades & floating ice shelves',
    maxDepthMeters: 19,
    lanternCount: 1,
    feature: 'glacier',
    waterTint: { top: '#3c94ab', mid: '#1f5e78', deep: '#0d2b40' },
    mountainTint: '#36546e',
    pierStyle: 'stone_jetty',
  },
  {
    id: 'sunken_chapel',
    index: 4,
    name: 'Sunken Chapel',
    unlockCost: 260,
    subtitle: 'Drowned bell-arches & stained-glass glow',
    maxDepthMeters: 22,
    lanternCount: 2,
    feature: 'chapel',
    waterTint: { top: '#316487', mid: '#1d3d5e', deep: '#0c192e' },
    mountainTint: '#313959',
    pierStyle: 'stone_jetty',
  },
  {
    id: 'kelp_cathedral',
    index: 5,
    name: 'Kelp Cathedral',
    unlockCost: 460,
    subtitle: 'Towering emerald fronds & deep light shafts',
    maxDepthMeters: 26,
    lanternCount: 2,
    feature: 'kelp',
    waterTint: { top: '#22756b', mid: '#134c49', deep: '#082326' },
    mountainTint: '#224242',
    pierStyle: 'timber',
  },
  {
    id: 'moonpool',
    index: 6,
    name: 'Moonpool',
    unlockCost: 750,
    subtitle: 'Crater sanctuary of luminous leviathans',
    maxDepthMeters: 34,
    lanternCount: 3,
    feature: 'moonpool',
    waterTint: { top: '#274d7d', mid: '#172b52', deep: '#080f26' },
    mountainTint: '#23284a',
    pierStyle: 'moon_altar',
  },
];

export const SPOTS_BY_ID = Object.fromEntries(SPOTS.map((s) => [s.id, s]));

export const TIDES = [
  {
    id: 'dawn',
    name: 'DAWN',
    tideName: 'LOW SLACK',
    start: 0.0,
    end: 0.25,
    currentStrength: 0.2,
    biteSpeed: 1.08,
    skyTop: '#31446e',
    skyMid: '#996a7a',
    skyHorizon: '#f5b378',
    sunColor: '#ffe099',
    lanternGlow: 0.45,
    starAlpha: 0.15,
    fogAlpha: 0.28,
  },
  {
    id: 'noon',
    name: 'NOON',
    tideName: 'RISING TIDE',
    start: 0.25,
    end: 0.5,
    currentStrength: 0.55,
    biteSpeed: 0.96,
    skyTop: '#2466a8',
    skyMid: '#5ca4d6',
    skyHorizon: '#c9e8f5',
    sunColor: '#fff8d1',
    lanternGlow: 0.08,
    starAlpha: 0.0,
    fogAlpha: 0.08,
  },
  {
    id: 'dusk',
    name: 'DUSK',
    tideName: 'HIGH SURGE',
    start: 0.5,
    end: 0.75,
    currentStrength: 0.9,
    biteSpeed: 1.18,
    skyTop: '#2a2759',
    skyMid: '#944365',
    skyHorizon: '#f28b4b',
    sunColor: '#ffb559',
    lanternGlow: 0.88,
    starAlpha: 0.36,
    fogAlpha: 0.16,
  },
  {
    id: 'moonrise',
    name: 'MOONRISE',
    tideName: 'EBB TIDE',
    start: 0.75,
    end: 1.0,
    currentStrength: 0.4,
    biteSpeed: 1.1,
    skyTop: '#081026',
    skyMid: '#14244a',
    skyHorizon: '#2a4673',
    sunColor: '#e3efff',
    lanternGlow: 1.0,
    starAlpha: 0.92,
    fogAlpha: 0.14,
  },
];

export function getTideAtProgress(dayProgress) {
  const p = clamp(dayProgress, 0, 0.9999);
  for (let i = 0; i < TIDES.length; i += 1) {
    if (p >= TIDES[i].start && p < TIDES[i].end) return TIDES[i];
  }
  return TIDES[TIDES.length - 1];
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function lerpColor(hexA, hexB, t) {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const r = Math.round(lerp(r1, r2, t));
  const g = Math.round(lerp(g1, g2, t));
  const b = Math.round(lerp(b1, b2, t));
  return `rgb(${r}, ${g}, ${b})`;
}

export function getTimePalette(dayProgress, spot) {
  const p = clamp(dayProgress, 0, 0.999);
  const scaled = p * TIDES.length;
  const idx = Math.min(TIDES.length - 1, Math.floor(scaled));
  const nextIdx = Math.min(TIDES.length - 1, idx + 1);
  const localT = clamp(scaled - idx, 0, 1);
  const blend = localT > 0.65 ? (localT - 0.65) / 0.35 : 0;

  const a = TIDES[idx];
  const b = TIDES[nextIdx];

  return {
    tide: a,
    skyTop: lerpColor(a.skyTop, b.skyTop, blend),
    skyMid: lerpColor(a.skyMid, b.skyMid, blend),
    skyHorizon: lerpColor(a.skyHorizon, b.skyHorizon, blend),
    sunColor: lerpColor(a.sunColor, b.sunColor, blend),
    lanternGlow: lerp(a.lanternGlow, b.lanternGlow, blend),
    starAlpha: lerp(a.starAlpha, b.starAlpha, blend),
    fogAlpha: lerp(a.fogAlpha, b.fogAlpha, blend),
    waterTop: lerpColor(spot.waterTint.top, a.skyHorizon, 0.16),
    waterMid: spot.waterTint.mid,
    waterDeep: lerpColor(spot.waterTint.deep, a.skyTop, 0.22),
  };
}

/**
 * Selects a hooked species based on current spot, tide, bait, lure, and cast depth.
 */
export function pickSpeciesForCast(rng, spot, tide, bait, lure, castDepthRatio) {
  const depthZone = castDepthRatio < 0.34 ? 'shallow' : castDepthRatio < 0.68 ? 'mid' : 'deep';
  const rareBoost = 1 + (bait.rareBonus || 0) + (lure ? lure.rareBonus || 0 : 0);

  const candidates = SPECIES_LIST.map((sp) => {
    const inSpot = sp.spots.includes(spot.id);
    if (!inSpot) return { item: sp, weight: 0 };

    let weight = sp.rarity === 'common' ? 32 : sp.rarity === 'rare' ? 14 : sp.rarity === 'epic' ? 5.5 : 1.7;
    if (sp.rarity !== 'common') weight *= rareBoost;

    if (sp.tides.includes(tide.id)) weight *= 2.1;
    else weight *= 0.45;

    if (sp.depth === depthZone) weight *= 1.65;
    if (sp.baits.includes(bait.id)) weight *= 1.8;
    if (lure && sp.baits.includes(lure.id)) weight *= 1.75;

    if (lure && lure.targetDepth === sp.depth) weight *= 1.35;
    if (bait.preferredDepth === sp.depth) weight *= 1.25;

    return { item: sp, weight };
  }).filter((entry) => entry.weight > 0);

  return rng.weightedPick(candidates) || SPECIES_LIST[0];
}
