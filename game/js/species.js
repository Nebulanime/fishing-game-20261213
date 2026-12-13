/**
 * 24 original mountain-lake fish species and procedural species illustrator.
 * Used across underwater rendering, leaping fights, catch cards, and the 24-slot album.
 */

export const RARITY_META = {
  common: { label: 'COMMON', stars: '*', color: '#9eb5c7', mult: 1.0 },
  rare: { label: 'RARE', stars: '**', color: '#57d1e8', mult: 1.55 },
  epic: { label: 'EPIC', stars: '***', color: '#f4c152', mult: 2.35 },
  legendary: { label: 'LEVIATHAN', stars: '****', color: '#c496ff', mult: 4.0 },
};

export const SPECIES_LIST = [
  // --- COMMON (10) ---
  {
    id: 'reed_minnow',
    name: 'Silver Reed Dace',
    latin: 'Leuciscus arundo',
    rarity: 'common',
    spots: ['reed_shallows', 'lantern_pier'],
    tides: ['dawn', 'noon'],
    baits: ['river_grub', 'silver_minnow'],
    depth: 'shallow',
    weightRange: [0.25, 0.75],
    baseValue: 18,
    stamina: 28,
    aggression: 0.25,
    leapChance: 0.12,
    shape: 'trout',
    pattern: 'barred',
    palette: { body: '#8cb3c9', belly: '#e7f1f6', fin: '#a8cbe0', accent: '#4d738d', eye: '#ffe38a' },
    lore: 'Darts through sunlit cattail stems whenever the morning breeze ripples the dock.',
  },
  {
    id: 'copper_sunfish',
    name: 'Copper Sunperch',
    latin: 'Lepomis cuprum',
    rarity: 'common',
    spots: ['reed_shallows', 'sunken_chapel'],
    tides: ['dawn', 'noon', 'dusk'],
    baits: ['river_grub', 'brass_spinner'],
    depth: 'shallow',
    weightRange: [0.4, 1.3],
    baseValue: 24,
    stamina: 34,
    aggression: 0.34,
    leapChance: 0.15,
    shape: 'sunfish',
    pattern: 'barred',
    palette: { body: '#d47c44', belly: '#f7ca79', fin: '#b84c2e', accent: '#3d695e', eye: '#ffd466' },
    lore: 'Broad-flanked and stubborn in shallow reeds, flashing burnished bronze as it turns.',
  },
  {
    id: 'glass_trout',
    name: 'Glasswater Trout',
    latin: 'Salmo vitreus',
    rarity: 'common',
    spots: ['reed_shallows', 'glacier_inlet', 'lantern_pier'],
    tides: ['dawn', 'noon', 'dusk'],
    baits: ['river_grub', 'silver_minnow', 'brass_spinner'],
    depth: 'mid',
    weightRange: [0.8, 2.4],
    baseValue: 32,
    stamina: 44,
    aggression: 0.42,
    leapChance: 0.32,
    shape: 'trout',
    pattern: 'speckled',
    palette: { body: '#63979c', belly: '#e6eff0', fin: '#d99a73', accent: '#233b42', eye: '#f4d378' },
    lore: 'Named for its translucent dorsal sheen that vanishes against clear alpine currents.',
  },
  {
    id: 'harbour_carp',
    name: 'Timberline Carp',
    latin: 'Cyprinus lignum',
    rarity: 'common',
    spots: ['lantern_pier', 'reed_shallows', 'sunken_chapel'],
    tides: ['noon', 'dusk', 'moonrise'],
    baits: ['river_grub', 'crushed_krill'],
    depth: 'deep',
    weightRange: [1.5, 4.1],
    baseValue: 38,
    stamina: 54,
    aggression: 0.38,
    leapChance: 0.08,
    shape: 'koi',
    pattern: 'armored',
    palette: { body: '#9c7848', belly: '#e6d2a2', fin: '#c48349', accent: '#543c21', eye: '#f7c863' },
    lore: 'Patrols old cedar pilings at steady depth, testing patience more than line speed.',
  },
  {
    id: 'pebble_loach',
    name: 'Siltstone Loach',
    latin: 'Cobitis saxum',
    rarity: 'common',
    spots: ['reed_shallows', 'glacier_inlet'],
    tides: ['dawn', 'moonrise'],
    baits: ['river_grub', 'crushed_krill'],
    depth: 'deep',
    weightRange: [0.35, 1.05],
    baseValue: 22,
    stamina: 32,
    aggression: 0.28,
    leapChance: 0.04,
    shape: 'catfish',
    pattern: 'speckled',
    palette: { body: '#7c7863', belly: '#c9c2ab', fin: '#9c9273', accent: '#3d392b', eye: '#f2c15a' },
    lore: 'Four neat barbels sweep gravel bars for fallen larvae before the midday glare arrives.',
  },
  {
    id: 'pine_chub',
    name: 'Pinecrest Chub',
    latin: 'Squalius pinus',
    rarity: 'common',
    spots: ['reed_shallows', 'kelp_cathedral'],
    tides: ['dawn', 'noon'],
    baits: ['river_grub', 'silver_minnow'],
    depth: 'shallow',
    weightRange: [0.45, 1.4],
    baseValue: 25,
    stamina: 35,
    aggression: 0.31,
    leapChance: 0.16,
    shape: 'trout',
    pattern: 'barred',
    palette: { body: '#588267', belly: '#dfebd9', fin: '#8eb589', accent: '#274031', eye: '#ffe07d' },
    lore: 'Takes drifting needles for stoneflies and strikes quickly near shadowed banks.',
  },
  {
    id: 'frost_smelt',
    name: 'Frostfin Smelt',
    latin: 'Osmerus gelu',
    rarity: 'common',
    spots: ['glacier_inlet', 'lantern_pier'],
    tides: ['dawn', 'noon', 'moonrise'],
    baits: ['silver_minnow', 'crushed_krill'],
    depth: 'shallow',
    weightRange: [0.2, 0.65],
    baseValue: 26,
    stamina: 30,
    aggression: 0.36,
    leapChance: 0.22,
    shape: 'pike',
    pattern: 'biolum',
    palette: { body: '#92c7e0', belly: '#eefaff', fin: '#cceeff', accent: '#487aa1', eye: '#ffffff' },
    lore: 'Travels in brisk cold ribbons where glacier melt meets the harbour basin.',
  },
  {
    id: 'bell_bullhead',
    name: 'Chapel Bullhead',
    latin: 'Ameiurus campana',
    rarity: 'common',
    spots: ['sunken_chapel', 'lantern_pier'],
    tides: ['dusk', 'moonrise'],
    baits: ['river_grub', 'crushed_krill'],
    depth: 'deep',
    weightRange: [0.9, 2.8],
    baseValue: 35,
    stamina: 50,
    aggression: 0.44,
    leapChance: 0.05,
    shape: 'catfish',
    pattern: 'armored',
    palette: { body: '#495466', belly: '#a7b4c4', fin: '#64758c', accent: '#1e242e', eye: '#f2b84b' },
    lore: 'Nests inside drowned stone arches, emerging only when dusk bells echo across the cove.',
  },
  {
    id: 'kelp_gudgeon',
    name: 'Emerald Gudgeon',
    latin: 'Gobio smaragdus',
    rarity: 'common',
    spots: ['kelp_cathedral', 'reed_shallows'],
    tides: ['noon', 'dusk'],
    baits: ['river_grub', 'jade_jig'],
    depth: 'mid',
    weightRange: [0.5, 1.6],
    baseValue: 31,
    stamina: 39,
    aggression: 0.35,
    leapChance: 0.14,
    shape: 'sunfish',
    pattern: 'speckled',
    palette: { body: '#368a6d', belly: '#b5ebd2', fin: '#5ec99f', accent: '#164536', eye: '#ffdb78' },
    lore: 'Hovers vertically between cathedral kelp ribbons, almost invisible in midday sunbeams.',
  },
  {
    id: 'amber_ruff',
    name: 'Amber Dock Ruffe',
    latin: 'Gymnocephalus portus',
    rarity: 'common',
    spots: ['lantern_pier', 'sunken_chapel'],
    tides: ['dawn', 'dusk'],
    baits: ['river_grub', 'silver_minnow'],
    depth: 'mid',
    weightRange: [0.4, 1.25],
    baseValue: 29,
    stamina: 38,
    aggression: 0.4,
    leapChance: 0.11,
    shape: 'sunfish',
    pattern: 'barred',
    palette: { body: '#bf8b3b', belly: '#f7dfa8', fin: '#e3a64b', accent: '#5e3c14', eye: '#ffea94' },
    lore: 'Spiny dorsal crest catches warm pier lantern light like hammered brass.',
  },

  // --- RARE (7) ---
  {
    id: 'cobalt_grayling',
    name: 'Cobalt Grayling',
    latin: 'Thymallus caeruleus',
    rarity: 'rare',
    spots: ['glacier_inlet', 'reed_shallows'],
    tides: ['dawn', 'noon'],
    baits: ['silver_minnow', 'brass_spinner', 'prism_feather'],
    depth: 'mid',
    weightRange: [1.2, 3.2],
    baseValue: 64,
    stamina: 62,
    aggression: 0.56,
    leapChance: 0.42,
    shape: 'trout',
    pattern: 'flame',
    palette: { body: '#3b73b5', belly: '#dce9f7', fin: '#76b5f5', accent: '#1d3963', eye: '#ffe794' },
    lore: 'Unfurls a sail-like indigo dorsal fin and leaps cleanly through icy spray.',
  },
  {
    id: 'stained_discus',
    name: 'Roseglass Discus',
    latin: 'Symphysodon vitrum',
    rarity: 'rare',
    spots: ['sunken_chapel', 'kelp_cathedral'],
    tides: ['noon', 'dusk'],
    baits: ['crushed_krill', 'jade_jig'],
    depth: 'mid',
    weightRange: [0.9, 2.5],
    baseValue: 72,
    stamina: 58,
    aggression: 0.52,
    leapChance: 0.18,
    shape: 'sunfish',
    pattern: 'flame',
    palette: { body: '#b5567c', belly: '#f5b8c7', fin: '#e87ca3', accent: '#4f2240', eye: '#ffd97d' },
    lore: 'Its iridescent fins mimic the drowned rose-window panes of the sunken chapel.',
  },
  {
    id: 'silver_pike',
    name: 'Needlewater Pike',
    latin: 'Esox acus',
    rarity: 'rare',
    spots: ['reed_shallows', 'kelp_cathedral', 'glacier_inlet'],
    tides: ['dawn', 'dusk'],
    baits: ['silver_minnow', 'brass_spinner'],
    depth: 'shallow',
    weightRange: [2.4, 6.8],
    baseValue: 82,
    stamina: 74,
    aggression: 0.68,
    leapChance: 0.48,
    shape: 'pike',
    pattern: 'barred',
    palette: { body: '#4a7a70', belly: '#d7ebe4', fin: '#d17b54', accent: '#1c3631', eye: '#ffcb57' },
    lore: 'An ambush spear of green-steel scales that snaps at spinners with explosive runs.',
  },
  {
    id: 'velvet_eel',
    name: 'Velvet Ribbon Eel',
    latin: 'Anguilla serica',
    rarity: 'rare',
    spots: ['sunken_chapel', 'moonpool'],
    tides: ['dusk', 'moonrise'],
    baits: ['crushed_krill', 'glow_shrimp'],
    depth: 'deep',
    weightRange: [1.6, 4.5],
    baseValue: 78,
    stamina: 70,
    aggression: 0.6,
    leapChance: 0.12,
    shape: 'eel',
    pattern: 'ribbon',
    palette: { body: '#3c3963', belly: '#9c98c9', fin: '#6d67a8', accent: '#e3c376', eye: '#9ef5ff' },
    lore: 'Coils smoothly out of submerged belfries once the first evening stars pierce the lake.',
  },
  {
    id: 'glacier_char',
    name: 'Rime-Crest Char',
    latin: 'Salvelinus pruina',
    rarity: 'rare',
    spots: ['glacier_inlet', 'moonpool'],
    tides: ['dawn', 'moonrise'],
    baits: ['silver_minnow', 'glow_shrimp', 'jade_jig'],
    depth: 'deep',
    weightRange: [1.8, 5.1],
    baseValue: 88,
    stamina: 76,
    aggression: 0.63,
    leapChance: 0.34,
    shape: 'trout',
    pattern: 'speckled',
    palette: { body: '#376a82', belly: '#f08a6c', fin: '#ffffff', accent: '#f7b299', eye: '#d9f8ff' },
    lore: 'White-edged crimson fins glow beneath floating glacial floes in twilight meltwater.',
  },
  {
    id: 'lantern_gourami',
    name: 'Paper-Lantern Fin',
    latin: 'Trichopodus lucerna',
    rarity: 'rare',
    spots: ['lantern_pier', 'kelp_cathedral'],
    tides: ['dusk', 'moonrise'],
    baits: ['crushed_krill', 'glow_shrimp', 'prism_feather'],
    depth: 'shallow',
    weightRange: [1.0, 2.9],
    baseValue: 76,
    stamina: 61,
    aggression: 0.54,
    leapChance: 0.28,
    shape: 'lantern',
    pattern: 'biolum',
    palette: { body: '#d97e38', belly: '#ffe3a8', fin: '#ffaf59', accent: '#802d18', eye: '#fff6c7' },
    lore: 'Drawn directly beneath hanging harbour lanterns, trailing luminous orange streamers.',
  },
  {
    id: 'iron_barbel',
    name: 'Anvilhead Catfish',
    latin: 'Silurus incus',
    rarity: 'rare',
    spots: ['sunken_chapel', 'lantern_pier', 'kelp_cathedral'],
    tides: ['noon', 'moonrise'],
    baits: ['crushed_krill', 'jade_jig'],
    depth: 'deep',
    weightRange: [3.2, 8.6],
    baseValue: 94,
    stamina: 85,
    aggression: 0.64,
    leapChance: 0.06,
    shape: 'catfish',
    pattern: 'armored',
    palette: { body: '#4a525c', belly: '#c4cdd6', fin: '#7a8796', accent: '#23282e', eye: '#ffba52' },
    lore: 'Plated skull and heavy downward dives force anglers to trust their drag rather than pull.',
  },

  // --- EPIC (4) ---
  {
    id: 'ember_koi',
    name: 'Ember Koi',
    latin: 'Cyprinus ignis',
    rarity: 'epic',
    spots: ['lantern_pier', 'sunken_chapel'],
    tides: ['dusk', 'dawn'],
    baits: ['glow_shrimp', 'crushed_krill', 'prism_feather'],
    depth: 'mid',
    weightRange: [2.6, 6.2],
    baseValue: 165,
    stamina: 92,
    aggression: 0.74,
    leapChance: 0.62,
    shape: 'koi',
    pattern: 'flame',
    palette: { body: '#e85b2c', belly: '#fff2cf', fin: '#ff9d3b', accent: '#1e1b24', eye: '#ffe98a' },
    lore: 'A living ember drifting beneath lantern reflections; breaches in fiery arcs when hooked.',
  },
  {
    id: 'cathedral_oarfish',
    name: 'Cathedral Oar-Ribbon',
    latin: 'Regalecus nemus',
    rarity: 'epic',
    spots: ['kelp_cathedral', 'moonpool'],
    tides: ['noon', 'dusk'],
    baits: ['jade_jig', 'glow_shrimp', 'prism_feather'],
    depth: 'deep',
    weightRange: [4.2, 10.5],
    baseValue: 190,
    stamina: 102,
    aggression: 0.72,
    leapChance: 0.38,
    shape: 'eel',
    pattern: 'ribbon',
    palette: { body: '#89b7c9', belly: '#eef8fc', fin: '#eb576d', accent: '#2d5c73', eye: '#fff0a6' },
    lore: 'Undulates like a silk banner through emerald kelp spires, cresting scarlet at the surface.',
  },
  {
    id: 'aurora_muskie',
    name: 'Aurora Glasspike',
    latin: 'Esox aurora',
    rarity: 'epic',
    spots: ['glacier_inlet', 'kelp_cathedral'],
    tides: ['dawn', 'moonrise'],
    baits: ['brass_spinner', 'moon_moth', 'prism_feather'],
    depth: 'mid',
    weightRange: [4.8, 11.4],
    baseValue: 210,
    stamina: 108,
    aggression: 0.8,
    leapChance: 0.56,
    shape: 'pike',
    pattern: 'biolum',
    palette: { body: '#2c828c', belly: '#cffcf7', fin: '#76f0c8', accent: '#b885f7', eye: '#ffffff' },
    lore: 'Shimmering teal and violet flanks ripple like northern lights beneath ice shelves.',
  },
  {
    id: 'vesper_angelfish',
    name: 'Vesper Crown Angler',
    latin: 'Pterophyllum vesper',
    rarity: 'epic',
    spots: ['sunken_chapel', 'moonpool'],
    tides: ['dusk', 'moonrise'],
    baits: ['glow_shrimp', 'moon_moth', 'jade_jig'],
    depth: 'deep',
    weightRange: [2.1, 5.4],
    baseValue: 180,
    stamina: 95,
    aggression: 0.71,
    leapChance: 0.3,
    shape: 'lantern',
    pattern: 'biolum',
    palette: { body: '#374878', belly: '#b4c6f5', fin: '#618be8', accent: '#ffd36b', eye: '#a6f9ff' },
    lore: 'Carries a golden filament above its brow, guiding lost schools through drowned belltowers.',
  },

  // --- LEGENDARY LEVIATHANS (3) ---
  {
    id: 'glacier_sovereign',
    name: 'Glacier Sovereign',
    latin: 'Hucho imperator',
    rarity: 'legendary',
    spots: ['glacier_inlet', 'kelp_cathedral'],
    tides: ['dawn', 'noon'],
    baits: ['moon_moth', 'jade_jig', 'prism_feather'],
    depth: 'deep',
    weightRange: [12.0, 26.5],
    baseValue: 440,
    stamina: 138,
    aggression: 0.88,
    leapChance: 0.58,
    shape: 'leviathan',
    pattern: 'armored',
    palette: { body: '#2b5e82', belly: '#dff6ff', fin: '#6ec8f2', accent: '#ffd875', eye: '#ffffff' },
    lore: 'An ancient crown-scaled taimen forged in blue ice; only patient drag masters survive its runs.',
  },
  {
    id: 'astral_sturgeon',
    name: 'Astral Scute Sturgeon',
    latin: 'Acipenser astra',
    rarity: 'legendary',
    spots: ['sunken_chapel', 'moonpool'],
    tides: ['dusk', 'moonrise'],
    baits: ['moon_moth', 'glow_shrimp', 'prism_feather'],
    depth: 'deep',
    weightRange: [15.5, 34.0],
    baseValue: 520,
    stamina: 152,
    aggression: 0.86,
    leapChance: 0.44,
    shape: 'leviathan',
    pattern: 'biolum',
    palette: { body: '#27355e', belly: '#bfd4f5', fin: '#699bf5', accent: '#ffe180', eye: '#b5fbff' },
    lore: 'Five rows of starlit bony scutes gleam along its spine as it rises from deep lake vaults.',
  },
  {
    id: 'moonwell_leviathan',
    name: 'Moonwell Leviathan',
    latin: 'Dracichthys lunae',
    rarity: 'legendary',
    spots: ['moonpool'],
    tides: ['moonrise'],
    baits: ['moon_moth', 'prism_feather'],
    depth: 'deep',
    weightRange: [22.0, 46.0],
    baseValue: 680,
    stamina: 168,
    aggression: 0.92,
    leapChance: 0.65,
    shape: 'leviathan',
    pattern: 'biolum',
    palette: { body: '#2b2459', belly: '#d7ceff', fin: '#9278f5', accent: '#75f7e1', eye: '#fff6b3' },
    lore: 'Mythic guardian of the Moonpool crater; its luminous whiskers turn midnight water into liquid silver.',
  },
];

export const SPECIES_BY_ID = Object.fromEntries(SPECIES_LIST.map((sp) => [sp.id, sp]));

/**
 * Procedurally draws a fish species centered at (x, y) facing right by default.
 * opts: { angle, scaleX, silhouette, silhouetteColor, phase, glow }
 */
export function drawFishSpecies(ctx, species, x, y, size, opts = {}) {
  const {
    angle = 0,
    facing = 1,
    silhouette = false,
    silhouetteColor = 'rgba(8, 22, 36, 0.55)',
    phase = 0,
    glow = 0,
  } = opts;

  const pal = species.palette;
  const tailWag = Math.sin(phase) * 0.14;
  const bodyLen = size;
  let bodyH = size * 0.34;
  if (species.shape === 'sunfish') bodyH = size * 0.54;
  else if (species.shape === 'lantern') bodyH = size * 0.46;
  else if (species.shape === 'pike') bodyH = size * 0.24;
  else if (species.shape === 'eel') bodyH = size * 0.18;
  else if (species.shape === 'leviathan') bodyH = size * 0.32;
  else if (species.shape === 'koi') bodyH = size * 0.38;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(facing, 1);

  if (!silhouette && (glow > 0 || species.rarity === 'legendary' || species.pattern === 'biolum')) {
    ctx.shadowColor = species.pattern === 'flame' ? pal.fin : pal.accent;
    ctx.shadowBlur = species.rarity === 'legendary' ? 16 : 8 + glow * 8;
  }

  const fillBody = silhouette ? silhouetteColor : pal.body;
  const fillBelly = silhouette ? silhouetteColor : pal.belly;
  const fillFin = silhouette ? silhouetteColor : pal.fin;
  const fillAccent = silhouette ? silhouetteColor : pal.accent;

  // Tail fin
  ctx.save();
  ctx.translate(-bodyLen * 0.46, 0);
  ctx.rotate(tailWag);
  ctx.fillStyle = fillFin;
  ctx.beginPath();
  if (species.shape === 'eel') {
    ctx.moveTo(4, -bodyH * 0.45);
    ctx.quadraticCurveTo(-bodyLen * 0.24, 0, 4, bodyH * 0.45);
  } else if (species.shape === 'koi' || species.shape === 'lantern') {
    ctx.moveTo(2, -bodyH * 0.2);
    ctx.quadraticCurveTo(-bodyLen * 0.28, -bodyH * 0.95, -bodyLen * 0.34, -bodyH * 0.45);
    ctx.quadraticCurveTo(-bodyLen * 0.16, 0, -bodyLen * 0.34, bodyH * 0.45);
    ctx.quadraticCurveTo(-bodyLen * 0.28, bodyH * 0.95, 2, bodyH * 0.2);
  } else {
    ctx.moveTo(0, -bodyH * 0.18);
    ctx.lineTo(-bodyLen * 0.26, -bodyH * 0.72);
    ctx.lineTo(-bodyLen * 0.15, 0);
    ctx.lineTo(-bodyLen * 0.26, bodyH * 0.72);
    ctx.lineTo(0, bodyH * 0.18);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Dorsal & ventral fins
  ctx.fillStyle = fillFin;
  ctx.beginPath();
  if (species.shape === 'eel') {
    ctx.moveTo(-bodyLen * 0.42, -bodyH * 0.45);
    ctx.quadraticCurveTo(0, -bodyH * 1.15, bodyLen * 0.25, -bodyH * 0.45);
  } else if (species.shape === 'leviathan') {
    ctx.moveTo(-bodyLen * 0.28, -bodyH * 0.4);
    ctx.lineTo(-bodyLen * 0.16, -bodyH * 1.12);
    ctx.lineTo(-bodyLen * 0.02, -bodyH * 0.55);
    ctx.lineTo(bodyLen * 0.08, -bodyH * 0.95);
    ctx.lineTo(bodyLen * 0.18, -bodyH * 0.44);
  } else {
    ctx.moveTo(-bodyLen * 0.18, -bodyH * 0.42);
    ctx.quadraticCurveTo(-bodyLen * 0.02, -bodyH * 1.1, bodyLen * 0.14, -bodyH * 0.44);
  }
  ctx.closePath();
  ctx.fill();

  // Bottom anal fin
  ctx.beginPath();
  ctx.moveTo(-bodyLen * 0.26, bodyH * 0.38);
  ctx.lineTo(-bodyLen * 0.14, bodyH * 0.78);
  ctx.lineTo(-bodyLen * 0.03, bodyH * 0.42);
  ctx.closePath();
  ctx.fill();

  // Main body contour
  ctx.beginPath();
  if (species.shape === 'eel') {
    ctx.moveTo(-bodyLen * 0.48, 0);
    ctx.bezierCurveTo(-bodyLen * 0.2, -bodyH * 0.85, bodyLen * 0.2, -bodyH * 0.75, bodyLen * 0.48, -bodyH * 0.1);
    ctx.quadraticCurveTo(bodyLen * 0.54, 0, bodyLen * 0.48, bodyH * 0.18);
    ctx.bezierCurveTo(bodyLen * 0.2, bodyH * 0.75, -bodyLen * 0.2, bodyH * 0.85, -bodyLen * 0.48, 0);
  } else if (species.shape === 'pike') {
    ctx.moveTo(-bodyLen * 0.48, 0);
    ctx.quadraticCurveTo(-bodyLen * 0.1, -bodyH * 0.65, bodyLen * 0.28, -bodyH * 0.45);
    ctx.lineTo(bodyLen * 0.53, -bodyH * 0.06);
    ctx.lineTo(bodyLen * 0.49, bodyH * 0.2);
    ctx.quadraticCurveTo(-bodyLen * 0.1, bodyH * 0.65, -bodyLen * 0.48, 0);
  } else {
    ctx.moveTo(-bodyLen * 0.48, 0);
    ctx.bezierCurveTo(-bodyLen * 0.24, -bodyH * 0.88, bodyLen * 0.22, -bodyH * 0.88, bodyLen * 0.5, 0);
    ctx.bezierCurveTo(bodyLen * 0.22, bodyH * 0.88, -bodyLen * 0.24, bodyH * 0.88, -bodyLen * 0.48, 0);
  }
  ctx.closePath();

  if (!silhouette) {
    const grad = ctx.createLinearGradient(0, -bodyH * 0.65, 0, bodyH * 0.65);
    grad.addColorStop(0, fillBody);
    grad.addColorStop(0.62, fillBody);
    grad.addColorStop(1, fillBelly);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = fillBody;
  }
  ctx.fill();

  if (!silhouette) {
    ctx.save();
    ctx.clip();

    // Markings by pattern
    ctx.fillStyle = fillAccent;
    ctx.strokeStyle = fillAccent;
    if (species.pattern === 'barred') {
      ctx.globalAlpha = 0.45;
      for (let i = -3; i <= 2; i += 1) {
        const bx = i * bodyLen * 0.11;
        ctx.beginPath();
        ctx.ellipse(bx, -bodyH * 0.15, bodyLen * 0.032, bodyH * 0.52, 0.15, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (species.pattern === 'speckled') {
      ctx.globalAlpha = 0.72;
      for (let i = 0; i < 11; i += 1) {
        const sx = (-0.34 + ((i * 37) % 68) / 100) * bodyLen;
        const sy = (-0.35 + ((i * 53) % 55) / 100) * bodyH;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1.2, size * 0.022), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (species.pattern === 'flame') {
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.moveTo(-bodyLen * 0.22, -bodyH * 0.55);
      ctx.quadraticCurveTo(0, -bodyH * 0.05, bodyLen * 0.18, -bodyH * 0.45);
      ctx.quadraticCurveTo(bodyLen * 0.04, bodyH * 0.25, -bodyLen * 0.28, bodyH * 0.12);
      ctx.closePath();
      ctx.fill();
    } else if (species.pattern === 'armored') {
      ctx.globalAlpha = 0.52;
      ctx.lineWidth = Math.max(1.2, size * 0.022);
      for (let i = -2; i <= 2; i += 1) {
        const sx = i * bodyLen * 0.12;
        ctx.beginPath();
        ctx.arc(sx, -bodyH * 0.22, bodyH * 0.18, 0, Math.PI);
        ctx.stroke();
      }
    } else if (species.pattern === 'biolum' || species.pattern === 'ribbon') {
      ctx.globalAlpha = 0.85;
      for (let i = -3; i <= 3; i += 1) {
        const sx = i * bodyLen * 0.095;
        ctx.beginPath();
        ctx.arc(sx, -bodyH * 0.08 + Math.sin(i) * bodyH * 0.1, Math.max(1.5, size * 0.025), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Gill line
    ctx.strokeStyle = 'rgba(15, 25, 38, 0.45)';
    ctx.lineWidth = Math.max(1.2, size * 0.02);
    ctx.beginPath();
    ctx.arc(bodyLen * 0.22, 0, bodyH * 0.36, Math.PI * 0.65, Math.PI * 1.35);
    ctx.stroke();

    // Pectoral fin
    ctx.fillStyle = fillFin;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(bodyLen * 0.12, bodyH * 0.24, bodyLen * 0.1, bodyH * 0.16, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Special appendages: Catfish/Koi/Leviathan whiskers or Lantern lure
    if (species.shape === 'catfish' || species.shape === 'koi' || species.shape === 'leviathan') {
      ctx.strokeStyle = fillAccent;
      ctx.lineWidth = Math.max(1.2, size * 0.018);
      ctx.beginPath();
      ctx.moveTo(bodyLen * 0.45, bodyH * 0.1);
      ctx.quadraticCurveTo(bodyLen * 0.62, bodyH * 0.36, bodyLen * 0.56, bodyH * 0.52);
      ctx.moveTo(bodyLen * 0.43, -bodyH * 0.05);
      ctx.quadraticCurveTo(bodyLen * 0.58, -bodyH * 0.24, bodyLen * 0.62, -bodyH * 0.1);
      ctx.stroke();
    } else if (species.shape === 'lantern') {
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = Math.max(1.3, size * 0.018);
      ctx.beginPath();
      ctx.moveTo(bodyLen * 0.3, -bodyH * 0.42);
      ctx.quadraticCurveTo(bodyLen * 0.52, -bodyH * 0.78, bodyLen * 0.6, -bodyH * 0.35);
      ctx.stroke();
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(bodyLen * 0.6, -bodyH * 0.35, Math.max(2.2, size * 0.036), 0, Math.PI * 2);
      ctx.fill();
    }

    // Eye
    const eyeX = bodyLen * 0.34;
    const eyeY = -bodyH * 0.14;
    const eyeR = Math.max(2, size * 0.044);
    ctx.fillStyle = pal.eye;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0d141d';
    ctx.beginPath();
    ctx.arc(eyeX + eyeR * 0.18, eyeY, eyeR * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeX - eyeR * 0.15, eyeY - eyeR * 0.25, eyeR * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
