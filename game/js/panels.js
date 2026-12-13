/**
 * DOM HUD, Spot Strip, Night Market Shop, 24-Slot Species Album, Day Ledger Log,
 * Harbour Quests, Catch Card art, and Day Summary panels for Glasswater Ledger.
 */

import { SPECIES_LIST, RARITY_META, drawFishSpecies } from './species.js';
import { SPOTS, getTideAtProgress } from './spots.js';
import { RODS, BAITS, LURES, getGearBonuses } from './gear.js';
import { clamp } from './rng.js';
import { soundEngine } from './audio.js';

export const QUEST_DEFINITIONS = [
  {
    id: 'first_ledger',
    title: 'Harbour Opener',
    desc: 'Log 5 catches in today\'s ledger',
    target: 5,
    reward: 65,
    measure: (s) => s.dayCatches.length,
  },
  {
    id: 'dawn_patrol',
    title: 'Golden Hour Strike',
    desc: 'Hit a x3 Perfect Hook Combo streak',
    target: 3,
    reward: 95,
    measure: (s) => s.bestCombo,
  },
  {
    id: 'rare_collector',
    title: 'Rare Collector',
    desc: 'Land 3 Rare or higher species',
    target: 3,
    reward: 140,
    measure: (s) => s.rareOrBetterCount,
  },
  {
    id: 'spot_explorer',
    title: 'Six-Pier Circuit',
    desc: 'Unlock and fish at 4 different spots',
    target: 4,
    reward: 180,
    measure: (s) => s.fishedSpots.size,
  },
  {
    id: 'album_keeper',
    title: 'Field Naturalist',
    desc: 'Fill 12 species in the Harbour Album',
    target: 12,
    reward: 240,
    measure: (s) => Object.keys(s.album).length,
  },
  {
    id: 'leviathan_hunter',
    title: 'Leviathan Ledger',
    desc: 'Land any Legendary Leviathan',
    target: 1,
    reward: 420,
    measure: (s) => s.leviathanCount,
  },
];

export function showToast(text, warn = false) {
  const fxLayer = document.getElementById('fx-layer');
  if (!fxLayer) return;
  const el = document.createElement('div');
  el.className = warn ? 'toast-msg warn' : 'toast-msg';
  el.textContent = text;
  fxLayer.appendChild(el);
  window.setTimeout(() => el.remove(), 2200);
}

export function spawnCoinFlyFx(amount) {
  const fxLayer = document.getElementById('fx-layer');
  const target = document.getElementById('hud-coins');
  if (!fxLayer || !target) return;

  const rect = target.getBoundingClientRect();
  const badge = document.createElement('div');
  badge.className = 'flying-coin';
  badge.textContent = `+${amount} c`;
  badge.style.left = `${Math.round(window.innerWidth * 0.5 - 24)}px`;
  badge.style.top = `${Math.round(window.innerHeight * 0.56)}px`;
  fxLayer.appendChild(badge);

  requestAnimationFrame(() => {
    const dx = rect.left - window.innerWidth * 0.5;
    const dy = rect.top - window.innerHeight * 0.56;
    badge.style.transform = `translate(${dx}px, ${dy}px) scale(0.8)`;
    badge.style.opacity = '0.15';
  });
  window.setTimeout(() => badge.remove(), 800);
}

export function updateHud(state) {
  const tide = getTideAtProgress(state.dayProgress);
  const gear = getGearBonuses(state);

  document.getElementById('hud-day').textContent = `DAY ${state.day}`;
  document.getElementById('hud-phase').textContent = tide.name;
  document.getElementById('hud-tide').textContent = tide.tideName;
  document.getElementById('hud-clock-fill').style.width = `${Math.round(state.dayProgress * 100)}%`;

  document.getElementById('hud-coins').textContent = `${state.coins} c`;
  document.getElementById('hud-catches').textContent = `${state.dayCatches.length}`;
  document.getElementById('hud-worth').textContent = `${state.dayWorth} c`;

  const comboChip = document.getElementById('hud-combo-chip');
  if (state.combo >= 2) {
    comboChip.classList.remove('hidden');
    document.getElementById('hud-combo').textContent = `x${state.combo}`;
  } else {
    comboChip.classList.add('hidden');
  }

  const windArrow = state.windDir >= 0 ? '->' : '<-';
  document.getElementById('hud-wind').innerHTML = `<span id="wind-arrow">${windArrow}</span> ${state.windSpeed} kt`;
  document.getElementById('hud-energy-fill').style.width = `${clamp(state.energy, 0, 100)}%`;

  document.getElementById('hud-rod-name').textContent = gear.rod.name;
  document.getElementById('hud-bait-name').textContent = gear.bait.name;
  document.getElementById('hud-lure-name').textContent = gear.lure ? gear.lure.name : 'None';

  const muteBtn = document.getElementById('btn-mute');
  if (muteBtn) {
    muteBtn.classList.toggle('muted', soundEngine.isMuted());
    muteBtn.textContent = soundEngine.isMuted() ? 'OFF' : 'SFX';
  }

  updateFightBanner(state, gear);
  updateQuestPill(state);
  updateActionHint(state);
}

function updateFightBanner(state, gear) {
  const banner = document.getElementById('fight-banner');
  const f = state.fight;
  if (f.phase !== 'FIGHT' || !f.hookedSpecies) {
    banner.classList.add('hidden');
    return;
  }
  banner.classList.remove('hidden');
  const sp = f.hookedSpecies;
  const meta = RARITY_META[sp.rarity];

  document.getElementById('fight-rarity').textContent = meta.label;
  document.getElementById('fight-rarity').style.color = meta.color;
  document.getElementById('fight-name').textContent = `${sp.name.toUpperCase()} — ${f.hookedWeight.toFixed(1)} kg!`;

  const cueEl = document.getElementById('fight-cue');
  cueEl.className = 'fight-cue';
  if (f.fish.behavior === 'pulling') {
    cueEl.textContent = 'SURGING — EASE OFF!';
    cueEl.classList.add('danger');
  } else if (f.fish.behavior === 'leaping') {
    cueEl.textContent = 'LEAPING — HOLD STEADY!';
    cueEl.classList.add('leap');
  } else if (f.fish.behavior === 'diving') {
    cueEl.textContent = 'DIVING DEEP — TAP REEL';
  } else {
    cueEl.textContent = 'TIRED — REEL IN NOW!';
  }

  const greenW = gear.rod.greenWidth * 100;
  const greenLeft = 50 - greenW * 0.5;
  const zoneEl = document.getElementById('tension-zone');
  zoneEl.style.left = `${greenLeft}%`;
  zoneEl.style.width = `${greenW}%`;

  const tensPct = clamp(f.tension * 100, 0, 100);
  document.getElementById('tension-fill').style.width = `${tensPct}%`;
  document.getElementById('tension-needle').style.left = `${tensPct}%`;

  const stamPct = clamp((f.fish.stamina / Math.max(1, f.fish.maxStamina)) * 100, 0, 100);
  document.getElementById('fish-stamina-fill').style.width = `${stamPct}%`;
  const distMeters = Math.max(1, Math.round(f.fish.dist * 34));
  document.getElementById('line-distance').textContent = `${distMeters} m`;
}

function updateQuestPill(state) {
  const active = QUEST_DEFINITIONS.find((q) => !state.claimedQuests.has(q.id)) || QUEST_DEFINITIONS[QUEST_DEFINITIONS.length - 1];
  const progress = Math.min(active.target, active.measure(state));
  document.getElementById('quest-pill-text').textContent = active.title;
  document.getElementById('quest-pill-progress').textContent = `${progress}/${active.target}`;
}

function updateActionHint(state) {
  const hint = document.getElementById('action-hint');
  const p = state.fight.phase;
  if (p === 'IDLE') {
    hint.textContent = state.energy <= 0
      ? 'Energy spent — click End Day to close today\'s ledger'
      : 'Aim over lake · Hold SPACE or Click to cast';
  } else if (p === 'CHARGING') {
    hint.textContent = 'Release SPACE / Mouse to cast!';
  } else if (p === 'CASTING') {
    hint.textContent = 'Line flying...';
  } else if (p === 'WAITING') {
    hint.textContent = 'Watch the bobber for nibbles...';
  } else if (p === 'BITE') {
    hint.textContent = 'BITE! Press SPACE or Click inside the green ring!';
  } else if (p === 'FIGHT') {
    hint.textContent = 'Hold SPACE / Mouse to reel · Release when surging';
  }
}

export function renderSpotStrip(state, onSelectSpot) {
  const strip = document.getElementById('spot-strip');
  strip.innerHTML = '';
  SPOTS.forEach((spot) => {
    const unlocked = state.unlockedSpots.has(spot.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `spot-btn${state.currentSpot.id === spot.id ? ' active' : ''}${unlocked ? '' : ' locked'}`;
    btn.innerHTML = unlocked
      ? `<span>${spot.index}. ${spot.name}</span>`
      : `<span>${spot.index}. ${spot.name}</span> <span class="spot-cost">${spot.unlockCost}c</span>`;
    btn.title = unlocked ? spot.subtitle : `Unlock ${spot.name} for ${spot.unlockCost} coins`;
    btn.addEventListener('click', () => onSelectSpot(spot.id));
    strip.appendChild(btn);
  });

  // Also update Menu spot preview pills
  const menuSpots = document.getElementById('menu-spot-preview');
  if (menuSpots) {
    menuSpots.innerHTML = '';
    SPOTS.forEach((spot) => {
      const tag = document.createElement('span');
      tag.className = 'pill pill-phase';
      tag.textContent = `${spot.index}. ${spot.name}`;
      menuSpots.appendChild(tag);
    });
  }
}

export function renderShopPanel(state, activeTab, callbacks) {
  document.getElementById('shop-coins').textContent = `${state.coins} c`;
  document.getElementById('shop-worth').textContent = `${state.dayWorth} c`;

  document.querySelectorAll('#shop-overlay .tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.shopTab === activeTab);
  });

  const grid = document.getElementById('shop-grid');
  grid.innerHTML = '';

  const items = activeTab === 'rods' ? RODS : activeTab === 'baits' ? BAITS : LURES;
  items.forEach((item) => {
    const owned = activeTab === 'rods'
      ? state.ownedRods.has(item.id)
      : activeTab === 'baits'
        ? state.ownedBaits.has(item.id)
        : state.ownedLures.has(item.id);
    const equipped = activeTab === 'rods'
      ? state.equippedRod === item.id
      : activeTab === 'baits'
        ? state.equippedBait === item.id
        : state.equippedLure === item.id;

    const card = document.createElement('div');
    card.className = `shop-card${equipped ? ' equipped' : ''}`;

    const statsList = activeTab === 'rods'
      ? `<li>Cast Range: <strong>${Math.round(item.castMult * 100)}%</strong></li>
         <li>Green Tension Zone: <strong>${Math.round(item.greenWidth * 100)}%</strong></li>
         <li>Reel Pull Power: <strong>${Math.round(item.reelPower * 100)}%</strong></li>`
      : activeTab === 'baits'
        ? `<li>Target Depth: <strong>${item.preferredDepth.toUpperCase()}</strong></li>
           <li>Bite Speed: <strong>+${Math.round(item.biteRateBonus * 100)}%</strong></li>
           <li>Rare Attraction: <strong>+${Math.round(item.rareBonus * 100)}%</strong></li>`
        : `<li>Cast Reach: <strong>+${Math.round(item.castBonus * 100)}%</strong></li>
           <li>Hook Window: <strong>+${Math.round(item.hookWindowBonus * 100)}%</strong></li>
           <li>Rare &amp; Leviathan Odds: <strong>+${Math.round(item.rareBonus * 100)}%</strong></li>`;

    const tagHtml = equipped
      ? '<span class="shop-tag equipped">EQUIPPED</span>'
      : owned
        ? '<span class="shop-tag owned">OWNED</span>'
        : `<span class="shop-tag price">${item.price} c</span>`;

    card.innerHTML = `
      <div>
        <div class="shop-card-top">
          <h3>${item.name}</h3>
          ${tagHtml}
        </div>
        <p class="shop-desc">${item.desc}</p>
        <ul class="shop-stats">${statsList}</ul>
      </div>
    `;

    const btn = document.createElement('button');
    btn.type = 'button';
    if (equipped) {
      btn.className = 'shop-action-btn is-equipped';
      btn.textContent = activeTab === 'lures' ? 'Equipped (Click to Unequip)' : 'Equipped';
      btn.disabled = activeTab !== 'lures';
      btn.addEventListener('click', () => callbacks.onEquip(activeTab, null));
    } else if (owned) {
      btn.className = 'shop-action-btn equip';
      btn.textContent = 'Equip Tackle';
      btn.addEventListener('click', () => callbacks.onEquip(activeTab, item.id));
    } else {
      btn.className = 'shop-action-btn';
      btn.textContent = state.coins >= item.price ? `Buy for ${item.price} c` : `Need ${item.price} c`;
      btn.disabled = state.coins < item.price;
      btn.addEventListener('click', () => callbacks.onBuy(activeTab, item));
    }

    card.appendChild(btn);
    grid.appendChild(card);
  });
}

export function renderAlbumAndLedgerPanel(state, activeTab, callbacks) {
  const discoveredCount = Object.keys(state.album).length;
  document.getElementById('album-summary-sub').textContent =
    `${discoveredCount} / ${SPECIES_LIST.length} Species Logged · Today's Worth: ${state.dayWorth} c`;
  document.getElementById('album-day-catches').textContent = `${state.dayCatches.length}`;
  document.getElementById('album-day-worth').textContent = `${state.dayWorth} c`;

  document.querySelectorAll('#album-overlay .tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.albumTab === activeTab);
  });

  const body = document.getElementById('album-body');
  body.innerHTML = '';

  if (activeTab === 'album') {
    const grid = document.createElement('div');
    grid.className = 'album-grid';

    SPECIES_LIST.forEach((sp) => {
      const entry = state.album[sp.id];
      const slot = document.createElement('div');
      slot.className = `album-slot tier-${sp.rarity}${entry ? ' discovered' : ''}`;

      const thumb = document.createElement('canvas');
      thumb.className = 'album-thumb';
      thumb.width = 120;
      thumb.height = 58;
      const tctx = thumb.getContext('2d');
      drawFishSpecies(tctx, sp, 60, 29, 70, {
        silhouette: !entry,
        silhouetteColor: 'rgba(130, 160, 190, 0.25)',
        phase: 0.4,
      });

      const meta = RARITY_META[sp.rarity];
      const nameEl = document.createElement('div');
      nameEl.className = 'album-name';
      nameEl.textContent = entry ? sp.name : `??? (${meta.label})`;

      const infoEl = document.createElement('div');
      infoEl.className = 'album-meta';
      infoEl.textContent = entry
        ? `${meta.stars} Best ${entry.bestWeight.toFixed(2)} kg · x${entry.count}`
        : `${sp.tides.join('/')} · ${sp.depth}`;

      slot.appendChild(thumb);
      slot.appendChild(nameEl);
      slot.appendChild(infoEl);
      grid.appendChild(slot);
    });

    body.appendChild(grid);

    if (state.dayCatches.length > 0) {
      const recentBar = document.createElement('div');
      recentBar.className = 'ledger-summary-bar ledger-preview-bar';
      recentBar.innerHTML = `
        <span><strong>Today's Ledger Preview</strong> (${state.dayCatches.length} catches)</span>
        <span>Day Total Worth: <strong class="ledger-coin">${state.dayWorth} c</strong></span>
      `;
      body.appendChild(recentBar);

      const previewTable = document.createElement('table');
      previewTable.className = 'ledger-table ledger-table-compact';
      previewTable.innerHTML = '<thead><tr><th>Species</th><th>Spot</th><th>Tide</th><th>Weight</th><th>Worth</th></tr></thead><tbody></tbody>';
      const pBody = previewTable.querySelector('tbody');
      const startIdx = Math.max(0, state.dayCatches.length - 3);
      for (let i = state.dayCatches.length - 1; i >= startIdx; i -= 1) {
        const c = state.dayCatches[i];
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${c.name}</strong></td>
          <td>${c.spotName}</td>
          <td>${c.tideName}</td>
          <td>${c.weight.toFixed(2)} kg</td>
          <td class="ledger-coin">+${c.value} c</td>
        `;
        pBody.appendChild(tr);
      }
      body.appendChild(previewTable);
    }
    return;
  }

  if (activeTab === 'ledger') {
    const best = state.dayCatches.reduce((top, c) => (!top || c.value > top.value ? c : top), null);
    const bar = document.createElement('div');
    bar.className = 'ledger-summary-bar';
    bar.innerHTML = `
      <span>Day <strong>${state.day}</strong> Total Catches: <strong>${state.dayCatches.length}</strong></span>
      <span>Day Total Worth: <strong class="ledger-coin">${state.dayWorth} c</strong></span>
      <span>Best Catch: <strong>${best ? `${best.name} (${best.weight.toFixed(2)} kg · ${best.value} c)` : 'None yet'}</strong></span>
    `;
    body.appendChild(bar);

    if (state.dayCatches.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'panel-sub';
      empty.textContent = 'No catches logged yet today. Cast into the lake to open your ledger.';
      body.appendChild(empty);
      return;
    }

    const table = document.createElement('table');
    table.className = 'ledger-table';
    table.innerHTML = `
      <thead>
        <tr>
          <th>#</th><th>Species</th><th>Tier</th><th>Spot</th><th>Tide</th><th>Weight</th><th>Value</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;
    const tbody = table.querySelector('tbody');
    for (let i = state.dayCatches.length - 1; i >= 0; i -= 1) {
      const c = state.dayCatches[i];
      const tr = document.createElement('tr');
      const meta = RARITY_META[c.rarity];
      tr.innerHTML = `
        <td>${i + 1}</td>
        <td><strong>${c.name}</strong></td>
        <td style="color:${meta.color}">${meta.stars} ${meta.label}</td>
        <td>${c.spotName}</td>
        <td>${c.tideName}</td>
        <td>${c.weight.toFixed(2)} kg</td>
        <td class="ledger-coin">+${c.value} c</td>
      `;
      tbody.appendChild(tr);
    }
    body.appendChild(table);
    return;
  }

  // Quests tab
  const qList = document.createElement('div');
  qList.className = 'quests-list';
  QUEST_DEFINITIONS.forEach((q) => {
    const val = Math.min(q.target, q.measure(state));
    const claimed = state.claimedQuests.has(q.id);
    const done = val >= q.target;

    const card = document.createElement('div');
    card.className = `quest-card${done ? ' complete' : ''}`;
    card.innerHTML = `
      <div class="shop-card-top">
        <strong>${q.title}</strong>
        <span class="shop-tag ${claimed ? 'owned' : 'price'}">${claimed ? 'CLAIMED' : `+${q.reward} c`}</span>
      </div>
      <p class="shop-desc">${q.desc}</p>
      <div class="quest-progress-bar">
        <div class="quest-progress-fill" style="width:${Math.round((val / q.target) * 100)}%"></div>
      </div>
      <div class="shop-card-top">
        <span class="album-meta">${val} / ${q.target}</span>
      </div>
    `;

    if (done && !claimed) {
      const claimBtn = document.createElement('button');
      claimBtn.type = 'button';
      claimBtn.className = 'shop-action-btn';
      claimBtn.textContent = `Claim +${q.reward} c`;
      claimBtn.addEventListener('click', () => callbacks.onClaimQuest(q));
      card.appendChild(claimBtn);
    }
    qList.appendChild(card);
  });
  body.appendChild(qList);
}

export function showCatchCardModal(catchRecord, isNewSpecies) {
  const meta = RARITY_META[catchRecord.species.rarity];
  document.getElementById('catch-new-stamp').classList.toggle('hidden', !isNewSpecies);
  document.getElementById('catch-rarity-stars').textContent = meta.stars;
  document.getElementById('catch-rarity-stars').style.color = meta.color;
  document.getElementById('catch-rarity-label').textContent = meta.label;
  document.getElementById('catch-title').textContent = catchRecord.species.name;
  document.getElementById('catch-latin').textContent =
    `${catchRecord.species.latin} · ${catchRecord.spotName} · ${catchRecord.tideName}`;
  document.getElementById('catch-weight').textContent = `${catchRecord.weight.toFixed(2)} kg`;
  document.getElementById('catch-value').textContent = `+${catchRecord.value} c`;
  document.getElementById('catch-bonus').textContent =
    catchRecord.combo > 1 ? `Combo x${catchRecord.combo}` : catchRecord.perfect ? 'Perfect Hook!' : 'Clean Catch';
  document.getElementById('catch-lore').textContent = catchRecord.species.lore;

  const canvas = document.getElementById('catch-canvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawFishSpecies(ctx, catchRecord.species, 160, 76, 172, { phase: 0.35, glow: 0.65 });

  document.getElementById('catch-card').classList.remove('hidden');
}

export function showDayEndSummary(state) {
  const best = state.dayCatches.reduce((top, c) => (!top || c.value > top.value ? c : top), null);
  const grade = state.dayWorth >= 650 ? 'S' : state.dayWorth >= 380 ? 'A' : state.dayWorth >= 170 ? 'B' : 'C';

  document.getElementById('day-end-title').textContent = `DAY ${state.day} LEDGER SUMMARY`;
  document.getElementById('day-end-grade').textContent = grade;
  document.getElementById('day-end-worth').textContent = `${state.dayWorth} c`;
  document.getElementById('day-end-count').textContent = `${state.dayCatches.length}`;
  document.getElementById('day-end-best').textContent = best ? `${best.name} (${best.weight.toFixed(1)} kg)` : 'None';
  document.getElementById('day-end-album').textContent = `${Object.keys(state.album).length} / ${SPECIES_LIST.length}`;

  document.getElementById('day-end-overlay').classList.remove('hidden');
}
