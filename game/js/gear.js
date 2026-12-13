/**
 * Tackle catalog for the Harbour Night Market: 5 rods, 4 baits, and 3 lures.
 * Rods govern cast range, tension window width, and reel pull; baits & lures shape bite ecology.
 */

export const RODS = [
  {
    id: 'willow_pole',
    name: 'Willow Pole',
    price: 0,
    castMult: 1.0,
    greenWidth: 0.28,
    reelPower: 1.0,
    tensionResist: 1.0,
    color: '#b07b4f',
    tipColor: '#f2d399',
    desc: 'Supple harbour starter rod. Balanced for gentle shallows and learning the line.',
  },
  {
    id: 'split_cane',
    name: 'Split-Cane Ledger',
    price: 130,
    castMult: 1.2,
    greenWidth: 0.34,
    reelPower: 1.16,
    tensionResist: 1.12,
    color: '#d49a4c',
    tipColor: '#ffe8a3',
    desc: 'Hand-planed bamboo taper that throws 20% farther and widens the safe tension zone.',
  },
  {
    id: 'glacier_carbon',
    name: 'Glacier Carbon',
    price: 320,
    castMult: 1.38,
    greenWidth: 0.4,
    reelPower: 1.32,
    tensionResist: 1.24,
    color: '#5fa4c7',
    tipColor: '#a8f0ff',
    desc: 'Crisp alpine composite built for wind-cutting casts and swift stamina drains.',
  },
  {
    id: 'lantern_rosewood',
    name: 'Lantern Rosewood',
    price: 590,
    castMult: 1.54,
    greenWidth: 0.46,
    reelPower: 1.48,
    tensionResist: 1.36,
    color: '#a84232',
    tipColor: '#ffbf69',
    desc: 'Brass-ferruled rosewood with warm balance and steady control against thrashing epics.',
  },
  {
    id: 'starlight_tidecaller',
    name: 'Starlight Tidecaller',
    price: 980,
    castMult: 1.72,
    greenWidth: 0.54,
    reelPower: 1.7,
    tensionResist: 1.55,
    color: '#6b5ec9',
    tipColor: '#8df7e5',
    desc: 'Masterwork silver-inlaid rod capable of spanning the Moonpool and taming Leviathans.',
  },
];

export const BAITS = [
  {
    id: 'river_grub',
    name: 'River Grub',
    price: 0,
    preferredDepth: 'shallow',
    biteRateBonus: 0.0,
    rareBonus: 0.0,
    desc: 'Plump cedar-bark grub. Reliable attraction for shallow & common harbour species.',
  },
  {
    id: 'silver_minnow',
    name: 'Silver Minnow',
    price: 75,
    preferredDepth: 'mid',
    biteRateBonus: 0.14,
    rareBonus: 0.25,
    desc: 'Flashing stream minnow that draws cruising trout, grayling, and ambush pike.',
  },
  {
    id: 'crushed_krill',
    name: 'Crushed Krill',
    price: 180,
    preferredDepth: 'deep',
    biteRateBonus: 0.2,
    rareBonus: 0.45,
    desc: 'Scented cold-water drift that sinks cleanly to deep carp, catfish, and eels.',
  },
  {
    id: 'glow_shrimp',
    name: 'Glow Shrimp',
    price: 360,
    preferredDepth: 'deep',
    biteRateBonus: 0.28,
    rareBonus: 0.85,
    desc: 'Luminous nocturnal shrimp prized by Ember Koi, Vesper Anglers, and Moonpool giants.',
  },
];

export const LURES = [
  {
    id: 'brass_spinner',
    name: 'Brass Spinner',
    price: 110,
    castBonus: 0.08,
    hookWindowBonus: 0.08,
    targetDepth: 'shallow',
    rareBonus: 0.35,
    desc: 'Whirring brass blade adds +8% cast reach and excites surface-striking predators.',
  },
  {
    id: 'jade_jig',
    name: 'Jade Jig',
    price: 270,
    castBonus: 0.06,
    hookWindowBonus: 0.14,
    targetDepth: 'deep',
    rareBonus: 0.65,
    desc: 'Weighted nephrite head sinks rapidly into mid & deep trenches with +14% hook window.',
  },
  {
    id: 'prism_feather',
    name: 'Prism Feather',
    price: 520,
    castBonus: 0.12,
    hookWindowBonus: 0.22,
    targetDepth: 'deep',
    rareBonus: 1.15,
    desc: 'Iridescent crest feather granting +12% cast reach, wide strike timing, and Leviathan lure.',
  },
];

export const RODS_BY_ID = Object.fromEntries(RODS.map((r) => [r.id, r]));
export const BAITS_BY_ID = Object.fromEntries(BAITS.map((b) => [b.id, b]));
export const LURES_BY_ID = Object.fromEntries(LURES.map((l) => [l.id, l]));

export function getGearBonuses(state) {
  const rod = RODS_BY_ID[state.equippedRod] || RODS[0];
  const bait = BAITS_BY_ID[state.equippedBait] || BAITS[0];
  const lure = state.equippedLure ? LURES_BY_ID[state.equippedLure] || null : null;
  const castMult = rod.castMult + (lure ? lure.castBonus : 0);
  const hookWindowMult = 1 + (lure ? lure.hookWindowBonus : 0);
  return { rod, bait, lure, castMult, hookWindowMult };
}
