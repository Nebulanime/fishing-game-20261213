/**
 * Main game loop, day clock, state persistence, deterministic shot modes,
 * and UI orchestration for Glasswater Ledger.
 */

import { createSeededRng, clamp, lerp } from './rng.js';
import { SPECIES_BY_ID, SPECIES_LIST, RARITY_META } from './species.js';
import { SPOTS, SPOTS_BY_ID, getTideAtProgress } from './spots.js';
import { RODS_BY_ID, BAITS_BY_ID, LURES_BY_ID } from './gear.js';
import { soundEngine } from './audio.js';
import {
  getLakeLayout,
  createInitialFightState,
  populateAmbientFish,
  startChargeCast,
  releaseChargeCast,
  attemptStrike,
  updateFightSimulation,
  spawnSplashParticles,
  spawnRipple,
} from './fight.js';
import { renderLakeScene } from './render.js';
import {
  QUEST_DEFINITIONS,
  showToast,
  spawnCoinFlyFx,
  updateHud,
  renderSpotStrip,
  renderShopPanel,
  renderAlbumAndLedgerPanel,
  showCatchCardModal,
  showDayEndSummary,
} from './panels.js';
import { bindInputHandlers } from './input.js';

const SAVE_KEY = 'glasswater_ledger_save_v1';

const canvas = document.getElementById('lake-canvas');
const ctx = canvas.getContext('2d');

function createBaseState(seedLabel = 'glasswater-day-1') {
  return {
    rng: createSeededRng(seedLabel),
    day: 1,
    dayProgress: 0.06,
    dayDurationSec: 155,
    coins: 60,
    dayWorth: 0,
    dayCatches: [],
    album: {},
    unlockedSpots: new Set(['reed_shallows', 'lantern_pier']),
    fishedSpots: new Set(['reed_shallows']),
    currentSpot: SPOTS_BY_ID.reed_shallows,
    ownedRods: new Set(['willow_pole']),
    ownedBaits: new Set(['river_grub']),
    ownedLures: new Set(),
    equippedRod: 'willow_pole',
    equippedBait: 'river_grub',
    equippedLure: null,
    combo: 0,
    bestCombo: 0,
    rareOrBetterCount: 0,
    leviathanCount: 0,
    claimedQuests: new Set(),
    windDir: 1,
    windSpeed: 2,
    windTimer: 16,
    energy: 100,
    isReelingInput: false,
    menuOpen: true,
    shopOpen: false,
    shopTab: 'rods',
    albumOpen: false,
    albumTab: 'album',
    helpOpen: false,
    paused: false,
    catchCardOpen: false,
    dayEndOpen: false,
    shotMode: null,
    fight: createInitialFightState(),
  };
}

let state = createBaseState();

function resetStateInPlace(seedLabel) {
  Object.assign(state, createBaseState(seedLabel));
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function getLayout() {
  return getLakeLayout(window.innerWidth, window.innerHeight);
}

function saveProgress() {
  if (state.shotMode) return;
  try {
    const payload = {
      day: state.day,
      dayProgress: state.dayProgress,
      coins: state.coins,
      dayWorth: state.dayWorth,
      dayCatches: state.dayCatches,
      album: state.album,
      unlockedSpots: [...state.unlockedSpots],
      fishedSpots: [...state.fishedSpots],
      currentSpotId: state.currentSpot.id,
      ownedRods: [...state.ownedRods],
      ownedBaits: [...state.ownedBaits],
      ownedLures: [...state.ownedLures],
      equippedRod: state.equippedRod,
      equippedBait: state.equippedBait,
      equippedLure: state.equippedLure,
      bestCombo: state.bestCombo,
      rareOrBetterCount: state.rareOrBetterCount,
      leviathanCount: state.leviathanCount,
      claimedQuests: [...state.claimedQuests],
      energy: state.energy,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

function loadSavedProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || typeof data.coins !== 'number') return false;

    state.day = data.day || 1;
    state.dayProgress = clamp(data.dayProgress ?? 0.06, 0.04, 0.96);
    state.coins = data.coins;
    state.dayWorth = data.dayWorth || 0;
    state.dayCatches = Array.isArray(data.dayCatches) ? data.dayCatches : [];
    state.album = data.album || {};
    state.unlockedSpots = new Set(data.unlockedSpots || ['reed_shallows', 'lantern_pier']);
    state.fishedSpots = new Set(data.fishedSpots || ['reed_shallows']);
    state.currentSpot = SPOTS_BY_ID[data.currentSpotId] || SPOTS[0];
    state.ownedRods = new Set(data.ownedRods || ['willow_pole']);
    state.ownedBaits = new Set(data.ownedBaits || ['river_grub']);
    state.ownedLures = new Set(data.ownedLures || []);
    state.equippedRod = RODS_BY_ID[data.equippedRod] ? data.equippedRod : 'willow_pole';
    state.equippedBait = BAITS_BY_ID[data.equippedBait] ? data.equippedBait : 'river_grub';
    state.equippedLure = data.equippedLure && LURES_BY_ID[data.equippedLure] ? data.equippedLure : null;
    state.bestCombo = data.bestCombo || 0;
    state.rareOrBetterCount = data.rareOrBetterCount || 0;
    state.leviathanCount = data.leviathanCount || 0;
    state.claimedQuests = new Set(data.claimedQuests || []);
    state.energy = clamp(data.energy ?? 100, 0, 100);
    return true;
  } catch {
    return false;
  }
}

function closeAllModals() {
  state.menuOpen = false;
  state.shopOpen = false;
  state.albumOpen = false;
  state.helpOpen = false;
  state.paused = false;
  state.catchCardOpen = false;
  state.dayEndOpen = false;
  document.getElementById('menu-overlay').classList.add('hidden');
  document.getElementById('shop-overlay').classList.add('hidden');
  document.getElementById('album-overlay').classList.add('hidden');
  document.getElementById('help-overlay').classList.add('hidden');
  document.getElementById('pause-overlay').classList.add('hidden');
  document.getElementById('catch-card').classList.add('hidden');
  document.getElementById('day-end-overlay').classList.add('hidden');
}

function selectSpot(spotId) {
  const spot = SPOTS_BY_ID[spotId];
  if (!spot) return;
  if (state.fight.phase !== 'IDLE') {
    showToast('Finish your current cast before moving spots!', true);
    return;
  }

  if (!state.unlockedSpots.has(spotId)) {
    if (state.coins < spot.unlockCost) {
      showToast(`Need ${spot.unlockCost} c to unlock ${spot.name}`, true);
      return;
    }
    state.coins -= spot.unlockCost;
    state.unlockedSpots.add(spotId);
    soundEngine.playCoinChime();
    showToast(`Unlocked ${spot.name}!`);
  }

  state.currentSpot = spot;
  state.fishedSpots.add(spot.id);
  populateAmbientFish(state.rng, state.fight, spot, getLayout());
  renderSpotStrip(state, selectSpot);
  updateHud(state);
  saveProgress();
}

function handleCatchResolution(result) {
  const sp = result.species;
  const tide = getTideAtProgress(state.dayProgress);
  const weightRatio = result.weight / Math.max(0.1, sp.weightRange[1]);
  const comboMult = 1 + Math.min(0.75, Math.max(0, state.combo - 1) * 0.12);
  const value = Math.round(sp.baseValue * (0.75 + weightRatio * 0.65) * comboMult);

  state.coins += value;
  state.dayWorth += value;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  if (sp.rarity !== 'common') state.rareOrBetterCount += 1;
  if (sp.rarity === 'legendary') state.leviathanCount += 1;

  const isNew = !state.album[sp.id];
  const prev = state.album[sp.id] || { count: 0, bestWeight: 0 };
  state.album[sp.id] = {
    count: prev.count + 1,
    bestWeight: Math.max(prev.bestWeight, result.weight),
  };

  const record = {
    speciesId: sp.id,
    name: sp.name,
    rarity: sp.rarity,
    weight: result.weight,
    value,
    spotName: state.currentSpot.name,
    tideName: tide.name,
  };
  state.dayCatches.push(record);

  soundEngine.playCatchFanfare(sp.rarity);
  spawnCoinFlyFx(value);

  // Check if any newly completed quest can be hinted
  const readyQuest = QUEST_DEFINITIONS.find((q) => !state.claimedQuests.has(q.id) && q.measure(state) >= q.target);
  if (readyQuest) {
    showToast(`Quest Ready: ${readyQuest.title} (+${readyQuest.reward} c)!`);
  }

  state.catchCardOpen = true;
  showCatchCardModal(
    {
      species: sp,
      weight: result.weight,
      value,
      combo: state.combo,
      perfect: result.perfect,
      spotName: state.currentSpot.name,
      tideName: tide.name,
    },
    isNew
  );
  updateHud(state);
  saveProgress();
}

function openShop(tab = state.shopTab) {
  const wasOpen = state.shopOpen;
  closeAllModals();
  if (wasOpen && tab === state.shopTab) return;
  state.shopOpen = true;
  state.shopTab = tab;
  document.getElementById('shop-overlay').classList.remove('hidden');
  renderShopPanel(state, state.shopTab, shopCallbacks);
}

const shopCallbacks = {
  onBuy(tab, item) {
    if (state.coins < item.price) return;
    state.coins -= item.price;
    if (tab === 'rods') {
      state.ownedRods.add(item.id);
      state.equippedRod = item.id;
    } else if (tab === 'baits') {
      state.ownedBaits.add(item.id);
      state.equippedBait = item.id;
    } else {
      state.ownedLures.add(item.id);
      state.equippedLure = item.id;
    }
    soundEngine.playCoinChime();
    showToast(`Purchased & equipped ${item.name}!`);
    renderShopPanel(state, state.shopTab, shopCallbacks);
    updateHud(state);
    saveProgress();
  },
  onEquip(tab, itemId) {
    if (tab === 'rods') state.equippedRod = itemId;
    else if (tab === 'baits') state.equippedBait = itemId;
    else state.equippedLure = itemId;
    soundEngine.playNibbleTick();
    renderShopPanel(state, state.shopTab, shopCallbacks);
    updateHud(state);
    saveProgress();
  },
};

function openAlbum(tab = state.albumTab) {
  const wasOpen = state.albumOpen;
  closeAllModals();
  if (wasOpen && tab === state.albumTab) return;
  state.albumOpen = true;
  state.albumTab = tab;
  document.getElementById('album-overlay').classList.remove('hidden');
  renderAlbumAndLedgerPanel(state, state.albumTab, albumCallbacks);
}

const albumCallbacks = {
  onClaimQuest(quest) {
    if (state.claimedQuests.has(quest.id)) return;
    state.claimedQuests.add(quest.id);
    state.coins += quest.reward;
    soundEngine.playCatchFanfare('rare');
    spawnCoinFlyFx(quest.reward);
    showToast(`Quest Claimed: +${quest.reward} c!`);
    renderAlbumAndLedgerPanel(state, state.albumTab, albumCallbacks);
    updateHud(state);
    saveProgress();
  },
};

function beginNextDay() {
  closeAllModals();
  state.day += 1;
  state.dayProgress = 0.06;
  state.dayWorth = 0;
  state.dayCatches = [];
  state.energy = 100;
  state.combo = 0;
  state.fight = createInitialFightState();
  populateAmbientFish(state.rng, state.fight, state.currentSpot, getLayout());
  updateHud(state);
  saveProgress();
  showToast(`Dawn breaks on Day ${state.day}!`);
}

function endCurrentDay() {
  if (state.fight.phase !== 'IDLE') {
    showToast('Finish reeling before closing the ledger!', true);
    return;
  }
  closeAllModals();
  state.dayEndOpen = true;
  showDayEndSummary(state);
}

function applyShotMode(shot) {
  state.shotMode = shot;
  state.rng = createSeededRng(`shot-${shot}`);
  closeAllModals();

  const layout = getLayout();

  // Populate realistic album & ledger history
  const sampleHistory = [
    ['reed_minnow', 0.54, 'Reed Shallows', 'Dawn'],
    ['copper_sunfish', 0.92, 'Reed Shallows', 'Dawn'],
    ['glass_trout', 1.85, 'Reed Shallows', 'Dawn'],
    ['pine_chub', 1.12, 'Reed Shallows', 'Noon'],
    ['cobalt_grayling', 2.45, 'Glacier Inlet', 'Noon'],
    ['frost_smelt', 0.48, 'Glacier Inlet', 'Noon'],
    ['silver_pike', 4.9, 'Reed Shallows', 'Noon'],
    ['amber_ruff', 0.95, 'Lantern Pier', 'Dusk'],
    ['harbour_carp', 3.4, 'Lantern Pier', 'Dusk'],
    ['lantern_gourami', 2.15, 'Lantern Pier', 'Dusk'],
    ['stained_discus', 1.88, 'Sunken Chapel', 'Dusk'],
    ['bell_bullhead', 2.2, 'Sunken Chapel', 'Dusk'],
    ['iron_barbel', 6.4, 'Lantern Pier', 'Dusk'],
    ['glacier_char', 3.9, 'Glacier Inlet', 'Moonrise'],
  ];

  state.unlockedSpots = new Set(SPOTS.map((s) => s.id));
  state.fishedSpots = new Set(['reed_shallows', 'lantern_pier', 'glacier_inlet', 'sunken_chapel']);
  state.ownedRods = new Set(['willow_pole', 'split_cane', 'glacier_carbon', 'lantern_rosewood']);
  state.ownedBaits = new Set(['river_grub', 'silver_minnow', 'crushed_krill', 'glow_shrimp']);
  state.ownedLures = new Set(['brass_spinner', 'jade_jig', 'prism_feather']);
  state.equippedRod = 'lantern_rosewood';
  state.equippedBait = 'glow_shrimp';
  state.equippedLure = 'prism_feather';

  sampleHistory.forEach(([id, wt, spotName, tideName]) => {
    const sp = SPECIES_BY_ID[id];
    const val = Math.round(sp.baseValue * 1.18);
    state.dayCatches.push({ speciesId: id, name: sp.name, rarity: sp.rarity, weight: wt, value: val, spotName, tideName });
    state.dayWorth += val;
    const prev = state.album[id] || { count: 0, bestWeight: 0 };
    state.album[id] = { count: prev.count + 1, bestWeight: Math.max(prev.bestWeight, wt) };
  });

  state.rareOrBetterCount = 6;
  state.bestCombo = 5;
  state.combo = 5;
  state.energy = 74;
  state.day = 2;

  if (shot === 'cover') {
    state.currentSpot = SPOTS_BY_ID.lantern_pier;
    state.dayProgress = 0.64; // Dusk High Surge
    state.coins = 640;
    populateAmbientFish(state.rng, state.fight, state.currentSpot, layout);

    const koi = SPECIES_BY_ID.ember_koi;
    state.fight.phase = 'FIGHT';
    state.fight.hookedSpecies = koi;
    state.fight.hookedWeight = 4.2;
    state.fight.tension = 0.56;
    state.fight.perfectHooked = true;
    const koiX = lerp(layout.pierEndX + 28, layout.maxCastX - 18, 0.50);
    state.fight.fish = {
      x: koiX,
      y: layout.waterY - 70,
      vx: 0,
      vy: 0,
      facing: 1,
      dist: 0.50,
      depthRatio: 0.35,
      scaleMult: 1.72,
      stamina: 34,
      maxStamina: 92,
      behavior: 'leaping',
      behaviorTimer: 0.9,
      leapProgress: 0.34,
      leapPeak: 92,
      tailPhase: 0.7,
    };

    // Extra near-surface fish shadows so the dusk lake feels lively
    const surfacePool = [
      { id: 'glass_trout', xFrac: 0.22, depthR: 0.14, facing: 1, size: 36 },
      { id: 'lantern_gourami', xFrac: 0.37, depthR: 0.21, facing: -1, size: 42 },
      { id: 'copper_sunfish', xFrac: 0.66, depthR: 0.16, facing: -1, size: 34 },
      { id: 'silver_pike', xFrac: 0.80, depthR: 0.24, facing: 1, size: 48 },
    ];
    surfacePool.forEach((sf, idx) => {
      const sp = SPECIES_BY_ID[sf.id];
      if (!sp) return;
      state.fight.ambientFish.push({
        species: sp,
        x: lerp(layout.minCastX, layout.maxCastX - 24, sf.xFrac),
        y: layout.waterY + sf.depthR * layout.waterDepth,
        depthRatio: sf.depthR,
        facing: sf.facing,
        speed: 22 + idx * 3,
        size: sf.size,
        phase: idx * 1.1,
        interested: false,
      });
    });

    // Concentric breach ripples beneath leaping Ember Koi
    state.fight.ripples.push(
      { x: koiX, y: layout.waterY, r: 22, maxR: 58, alpha: 0.92, color: 'rgba(255, 232, 160, 0.92)' },
      { x: koiX, y: layout.waterY, r: 44, maxR: 88, alpha: 0.72, color: 'rgba(210, 246, 255, 0.85)' },
      { x: koiX, y: layout.waterY, r: 68, maxR: 120, alpha: 0.48, color: 'rgba(255, 198, 112, 0.72)' }
    );

    // Pre-burst mid-air splash droplets fanning from the water breach
    for (let i = 0; i < 32; i += 1) {
      const spread = (i / 31 - 0.5) * 2;
      const angle = -Math.PI * 0.5 + spread * 1.05;
      const speed = 130 + (i % 5) * 32;
      const stepT = 0.08 + (i % 4) * 0.065;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      state.fight.particles.push({
        x: koiX + spread * 14,
        y: layout.waterY + vy * stepT + 190 * stepT * stepT,
        vx,
        vy: vy + 380 * stepT,
        size: 2.2 + (i % 4) * 0.85,
        life: 0.55 + (i % 3) * 0.14,
        maxLife: 0.85,
        color: i % 3 === 0 ? '#ffe5a3' : '#e8fbff',
        anchorX: koiX,
      });
    }
  } else if (shot === 'shop') {
    state.currentSpot = SPOTS_BY_ID.lantern_pier;
    state.dayProgress = 0.84; // Moonrise
    state.coins = 720;
    populateAmbientFish(state.rng, state.fight, state.currentSpot, layout);
    openShop('rods');
  } else if (shot === 'album') {
    state.currentSpot = SPOTS_BY_ID.sunken_chapel;
    state.dayProgress = 0.62;
    state.coins = 580;
    // Add a couple extra epic/legendary entries so album grid pops richly
    state.album.ember_koi = { count: 2, bestWeight: 4.8 };
    state.album.velvet_eel = { count: 1, bestWeight: 3.1 };
    state.album.glacier_sovereign = { count: 1, bestWeight: 18.4 };
    state.leviathanCount = 1;
    populateAmbientFish(state.rng, state.fight, state.currentSpot, layout);
    openAlbum('album');
  } else if (shot === 'moonpool') {
    state.currentSpot = SPOTS_BY_ID.moonpool;
    state.dayProgress = 0.88; // Deep Moonrise
    state.coins = 1280;
    state.ownedRods.add('starlight_tidecaller');
    state.equippedRod = 'starlight_tidecaller';
    state.combo = 4;
    populateAmbientFish(state.rng, state.fight, state.currentSpot, layout);

    const levi = SPECIES_BY_ID.moonwell_leviathan;
    state.fight.phase = 'FIGHT';
    state.fight.hookedSpecies = levi;
    state.fight.hookedWeight = 36.4;
    state.fight.tension = 0.52;
    state.fight.fish = {
      x: lerp(layout.pierEndX + 28, layout.maxCastX - 18, 0.58),
      y: layout.waterY + layout.waterDepth * 0.42,
      vx: 0,
      vy: 0,
      facing: -1,
      dist: 0.58,
      depthRatio: 0.42,
      stamina: 96,
      maxStamina: 168,
      behavior: 'pulling',
      behaviorTimer: 1.4,
      leapProgress: 0,
      leapPeak: 118,
      tailPhase: 1.2,
    };
    spawnRipple(state.fight, state.fight.fish.x, layout.waterY, 64, 'rgba(130, 240, 255, 0.85)');
  }

  renderSpotStrip(state, selectSpot);
  updateHud(state);
}

const actions = {
  beginCast: () => startChargeCast(state),
  launchCast: () => releaseChargeCast(state, getLayout()),
  strikeHook: () => {
    const res = attemptStrike(state, getLayout());
    if (res && res.event === 'hooked') updateHud(state);
  },
  closeCatchCard: () => {
    state.catchCardOpen = false;
    document.getElementById('catch-card').classList.add('hidden');
  },
  toggleShop: () => openShop(state.shopTab),
  toggleAlbum: (tab = 'album') => openAlbum(tab),
  toggleHelp: () => {
    const was = state.helpOpen;
    closeAllModals();
    if (!was) {
      state.helpOpen = true;
      document.getElementById('help-overlay').classList.remove('hidden');
    }
  },
  toggleMute: () => {
    soundEngine.setMuted(!soundEngine.isMuted());
    updateHud(state);
  },
  handleEscapeOrPause: () => {
    if (state.catchCardOpen) {
      actions.closeCatchCard();
      return;
    }
    if (state.shopOpen || state.albumOpen || state.helpOpen) {
      closeAllModals();
      return;
    }
    if (state.menuOpen || state.dayEndOpen) return;
    state.paused = !state.paused;
    document.getElementById('pause-overlay').classList.toggle('hidden', !state.paused);
  },
  selectSpotByIndex: (idx) => {
    const spot = SPOTS.find((s) => s.index === idx);
    if (spot) selectSpot(spot.id);
  },
};

function bindUiButtons() {
  document.getElementById('btn-shop').addEventListener('click', () => openShop('rods'));
  document.getElementById('btn-album').addEventListener('click', () => openAlbum('album'));
  document.getElementById('btn-quests').addEventListener('click', () => openAlbum('quests'));
  document.getElementById('quest-pill').addEventListener('click', () => openAlbum('quests'));
  document.getElementById('btn-help').addEventListener('click', () => actions.toggleHelp());
  document.getElementById('btn-mute').addEventListener('click', () => actions.toggleMute());
  document.getElementById('btn-pause').addEventListener('click', () => actions.handleEscapeOrPause());
  document.getElementById('btn-end-day').addEventListener('click', endCurrentDay);

  document.querySelectorAll('#tackle-strip .tackle-chip').forEach((chip) => {
    chip.addEventListener('click', () => openShop(chip.dataset.shopTab));
  });

  document.getElementById('btn-close-shop').addEventListener('click', closeAllModals);
  document.getElementById('btn-close-album').addEventListener('click', closeAllModals);
  document.getElementById('btn-close-help').addEventListener('click', closeAllModals);
  document.getElementById('btn-catch-ok').addEventListener('click', actions.closeCatchCard);

  document.querySelectorAll('#shop-overlay .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.shopTab = btn.dataset.shopTab;
      renderShopPanel(state, state.shopTab, shopCallbacks);
    });
  });

  document.querySelectorAll('#album-overlay .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.albumTab = btn.dataset.albumTab;
      renderAlbumAndLedgerPanel(state, state.albumTab, albumCallbacks);
    });
  });

  document.getElementById('btn-new-day').addEventListener('click', () => {
    soundEngine.unlock();
    resetStateInPlace(`glasswater-${Date.now()}`);
    closeAllModals();
    populateAmbientFish(state.rng, state.fight, state.currentSpot, getLayout());
    renderSpotStrip(state, selectSpot);
    updateHud(state);
    saveProgress();
  });

  document.getElementById('btn-continue').addEventListener('click', () => {
    soundEngine.unlock();
    closeAllModals();
    updateHud(state);
  });

  document.getElementById('btn-day-shop').addEventListener('click', () => openShop('rods'));
  document.getElementById('btn-next-day').addEventListener('click', beginNextDay);
  document.getElementById('btn-resume').addEventListener('click', () => actions.handleEscapeOrPause());
  document.getElementById('btn-back-menu').addEventListener('click', () => {
    closeAllModals();
    state.menuOpen = true;
    document.getElementById('menu-overlay').classList.remove('hidden');
  });
}

let lastTimestamp = performance.now();

function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  const timeSec = now / 1000;
  const layout = getLayout();

  const activeLakeSimulation = !state.paused && !state.shopOpen && !state.albumOpen && !state.helpOpen && !state.dayEndOpen && !state.catchCardOpen;

  if (activeLakeSimulation) {
    if (state.shotMode) {
      // Gentle living animation in shot modes without drifting off the framed fight state
      for (let i = 0; i < state.fight.ambientFish.length; i += 1) {
        const af = state.fight.ambientFish[i];
        af.phase += dt * 4.2;
        af.x += af.facing * af.speed * 0.35 * dt;
        if (af.x < layout.minCastX - 20) af.facing = 1;
        if (af.x > layout.maxCastX - 10) af.facing = -1;
      }
      state.fight.fish.tailPhase += dt * 13;
      for (let i = state.fight.ripples.length - 1; i >= 0; i -= 1) {
        const r = state.fight.ripples[i];
        r.r += dt * 28;
        r.alpha = clamp(1 - r.r / r.maxR, 0, 1);
        if (r.r >= r.maxR) {
          r.r = 10;
          r.alpha = 0.88;
        }
      }
      for (let i = 0; i < state.fight.particles.length; i += 1) {
        const p = state.fight.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 380 * dt;
        if (p.y > layout.waterY + 4) {
          const spread = ((i % 16) / 15 - 0.5) * 2;
          const angle = -Math.PI * 0.5 + spread * 1.05;
          const speed = 135 + (i % 5) * 30;
          p.x = (p.anchorX || state.fight.fish.x) + spread * 12;
          p.y = layout.waterY - 2;
          p.vx = Math.cos(angle) * speed;
          p.vy = Math.sin(angle) * speed;
        }
      }
    } else {
      if (!state.menuOpen) {
        state.dayProgress = clamp(state.dayProgress + dt / state.dayDurationSec, 0, 1);
        state.windTimer -= dt;
        if (state.windTimer <= 0) {
          state.windTimer = state.rng.range(14, 22);
          state.windDir = state.rng.next() > 0.45 ? 1 : -1;
          state.windSpeed = state.rng.int(1, 5);
        }

        const result = updateFightSimulation(state, layout, dt, state.isReelingInput);
        if (result) {
          if (result.event === 'caught') handleCatchResolution(result);
          else updateHud(state);
        }

        if (state.dayProgress >= 1 && state.fight.phase === 'IDLE') {
          endCurrentDay();
        }
      } else {
        updateFightSimulation(state, layout, dt, false);
      }
      updateHud(state);
    }
  }

  renderLakeScene(ctx, state, layout, timeSec);
  requestAnimationFrame(gameLoop);
}

function init() {
  resizeCanvas();
  window.addEventListener('resize', () => {
    resizeCanvas();
    const layout = getLayout();
    populateAmbientFish(state.rng, state.fight, state.currentSpot, layout);
    if (state.shotMode === 'cover') {
      state.fight.fish.x = lerp(layout.pierEndX + 28, layout.maxCastX - 18, 0.50);
      state.fight.fish.y = layout.waterY - 70;
    } else if (state.shotMode === 'moonpool') {
      state.fight.fish.x = lerp(layout.pierEndX + 28, layout.maxCastX - 18, 0.58);
      state.fight.fish.y = layout.waterY + layout.waterDepth * 0.42;
    }
  });

  bindUiButtons();
  bindInputHandlers(canvas, state, actions);

  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot && ['cover', 'shop', 'album', 'moonpool'].includes(shot)) {
    applyShotMode(shot);
  } else {
    const hasSave = loadSavedProgress();
    document.getElementById('btn-continue').classList.toggle('hidden', !hasSave);
    populateAmbientFish(state.rng, state.fight, state.currentSpot, getLayout());
    renderSpotStrip(state, selectSpot);
    updateHud(state);
  }

  requestAnimationFrame(gameLoop);
}

init();
