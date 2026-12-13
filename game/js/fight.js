/**
 * Cast, bite-timing, and line-tension fight state machine for Glasswater Ledger.
 * Shared lake layout geometry ensures pier, water surface, cast arcs, and fish align cleanly.
 */

import { clamp, lerp } from './rng.js';
import { getGearBonuses } from './gear.js';
import { pickSpeciesForCast, getTideAtProgress } from './spots.js';
import { SPECIES_LIST } from './species.js';
import { soundEngine } from './audio.js';

export function getLakeLayout(width, height) {
  const topSafe = 56;
  const bottomSafe = 50;
  const waterY = Math.round(height * 0.44);
  const floorY = height - bottomSafe;
  const pierEndX = Math.round(clamp(width * 0.165, 165, 240));
  const pierDeckY = waterY - 26;
  const anglerX = pierEndX - 42;
  const anglerY = pierDeckY;
  const minCastX = pierEndX + 86;
  const maxCastX = width - 56;
  return {
    width,
    height,
    topSafe,
    bottomSafe,
    waterY,
    floorY,
    waterDepth: Math.max(140, floorY - waterY),
    pierEndX,
    pierDeckY,
    anglerX,
    anglerY,
    minCastX,
    maxCastX,
  };
}

export function getRodTip(layout, fightState, gear) {
  const bend = fightState.phase === 'FIGHT'
    ? clamp(fightState.tension * 1.15, 0.08, 1.0)
    : fightState.phase === 'CHARGING'
      ? -0.25 * fightState.chargePower
      : 0.06;
  const rodLen = 68 + (gear ? (gear.rod.castMult - 1) * 18 : 0);
  const baseX = layout.anglerX + 16;
  const baseY = layout.anglerY - 36;
  const angle = -0.62 + bend * 0.65;
  return {
    baseX,
    baseY,
    tipX: baseX + Math.cos(angle) * rodLen,
    tipY: baseY + Math.sin(angle) * rodLen + bend * 14,
    bend,
  };
}

export function createInitialFightState() {
  return {
    phase: 'IDLE', // IDLE | CHARGING | CASTING | WAITING | BITE | FIGHT
    chargePower: 0,
    chargeDir: 1,
    aimX: 640,
    aimY: 360,
    bobber: { x: 420, y: 316, vx: 0, vy: 0, startX: 0, startY: 0, targetX: 420, flightT: 0, dip: 0 },
    castDepthRatio: 0.45,
    waitTimer: 0,
    nibbleTimer: 0,
    nibblesLeft: 0,
    biteTimer: 0,
    biteDuration: 1.15,
    perfectHooked: false,
    hookedSpecies: null,
    hookedWeight: 1.0,
    fish: {
      x: 680,
      y: 380,
      vx: 0,
      vy: 0,
      facing: -1,
      dist: 0.55, // normalized 0 (at pier) .. 1 (far edge)
      depthRatio: 0.45,
      stamina: 50,
      maxStamina: 50,
      behavior: 'pulling', // pulling | tired | diving | leaping
      behaviorTimer: 1.2,
      leapProgress: 0,
      leapPeak: 90,
      tailPhase: 0,
    },
    tension: 0.35,
    overTensionTimer: 0,
    slackTimer: 0,
    screenShake: 0,
    ripples: [],
    particles: [],
    ambientFish: [],
    floatingCues: [],
  };
}

export function spawnRipple(fight, x, y, maxRadius = 46, color = 'rgba(220, 246, 255, 0.72)') {
  fight.ripples.push({ x, y, r: 4, maxR: maxRadius, alpha: 0.9, color });
}

export function spawnSplashParticles(fight, x, y, count = 14, speed = 150, tint = '#e4f8ff') {
  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI * (0.12 + Math.random() * 0.76);
    const spd = speed * (0.45 + Math.random() * 0.75);
    fight.particles.push({
      x: x + (Math.random() - 0.5) * 18,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      size: 2 + Math.random() * 3.2,
      life: 0.45 + Math.random() * 0.45,
      maxLife: 0.9,
      color: tint,
    });
  }
}

export function spawnFloatingCue(fight, x, y, text, color = '#ffe599') {
  fight.floatingCues.push({ x, y, text, color, life: 1.35, maxLife: 1.35 });
}

export function populateAmbientFish(rng, fight, spot, layout) {
  const pool = SPECIES_LIST.filter((sp) => sp.spots.includes(spot.id));
  const list = [];
  const count = 9;
  for (let i = 0; i < count; i += 1) {
    const sp = rng.pick(pool) || SPECIES_LIST[0];
    const depthBand = sp.depth === 'shallow' ? [0.16, 0.34] : sp.depth === 'mid' ? [0.36, 0.66] : [0.68, 0.88];
    const depthR = rng.range(depthBand[0], depthBand[1]);
    const dir = rng.next() > 0.5 ? 1 : -1;
    const baseSize = sp.rarity === 'legendary' ? 88 : sp.rarity === 'epic' ? 54 : sp.rarity === 'rare' ? 42 : 31;
    list.push({
      species: sp,
      x: rng.range(layout.minCastX - 20, layout.maxCastX - 10),
      y: layout.waterY + depthR * layout.waterDepth,
      depthRatio: depthR,
      facing: dir,
      speed: rng.range(16, 36) * (sp.rarity === 'legendary' ? 0.72 : 1),
      size: baseSize + rng.range(-4, 7),
      phase: rng.range(0, Math.PI * 2),
      interested: false,
    });
  }
  fight.ambientFish = list;
}

export function computeCastTarget(state, layout) {
  const gear = getGearBonuses(state);
  const fight = state.fight;
  const maxSpan = (layout.maxCastX - layout.minCastX);
  const reachFactor = clamp(gear.castMult / 1.72, 0.45, 1.0);
  const effectiveMaxX = layout.minCastX + maxSpan * reachFactor;

  const aimRatio = clamp((fight.aimX - layout.minCastX) / Math.max(1, maxSpan), 0.08, 1.0);
  const powerRatio = fight.phase === 'CHARGING' || fight.phase === 'CASTING'
    ? clamp(0.22 + fight.chargePower * 0.78, 0.22, 1.0)
    : aimRatio;

  const windPush = state.windSpeed * state.windDir * 11;
  const rawX = lerp(layout.minCastX, effectiveMaxX, clamp(powerRatio * 0.65 + aimRatio * 0.35, 0.12, 1.0)) + windPush;
  return clamp(rawX, layout.minCastX, layout.maxCastX);
}

export function startChargeCast(state) {
  if (state.fight.phase !== 'IDLE') return;
  if (state.energy <= 0) return;
  state.fight.phase = 'CHARGING';
  state.fight.chargePower = 0.15;
  state.fight.chargeDir = 1;
}

export function releaseChargeCast(state, layout) {
  const f = state.fight;
  if (f.phase !== 'CHARGING') return;
  const gear = getGearBonuses(state);
  const rodTip = getRodTip(layout, f, gear);
  const targetX = computeCastTarget(state, layout);

  f.phase = 'CASTING';
  f.bobber.startX = rodTip.tipX;
  f.bobber.startY = rodTip.tipY;
  f.bobber.x = rodTip.tipX;
  f.bobber.y = rodTip.tipY;
  f.bobber.targetX = targetX;
  f.bobber.flightT = 0;
  f.bobber.dip = 0;

  const distRatio = clamp((targetX - layout.minCastX) / Math.max(1, layout.maxCastX - layout.minCastX), 0.1, 1);
  const lureDepthBias = gear.lure && gear.lure.targetDepth === 'deep' ? 0.24 : gear.lure && gear.lure.targetDepth === 'shallow' ? -0.14 : 0;
  const baitDepthBias = gear.bait.preferredDepth === 'deep' ? 0.18 : gear.bait.preferredDepth === 'shallow' ? -0.1 : 0.05;
  f.castDepthRatio = clamp(0.25 + distRatio * 0.45 + lureDepthBias + baitDepthBias, 0.14, 0.9);

  state.energy = Math.max(0, state.energy - 4);
  soundEngine.playCastWhoosh(f.chargePower);
}

export function attemptStrike(state, layout) {
  const f = state.fight;
  if (f.phase === 'WAITING') {
    // Pulled too early before bite!
    f.phase = 'IDLE';
    state.combo = 0;
    spawnFloatingCue(f, f.bobber.x, layout.waterY - 22, 'TOO EARLY — LINE PULLED', '#ffb2a8');
    soundEngine.playCastWhoosh(0.3);
    return { event: 'early' };
  }

  if (f.phase !== 'BITE') return null;

  const ratio = clamp(f.biteTimer / Math.max(0.01, f.biteDuration), 0, 1);
  const isPerfect = ratio >= 0.26 && ratio <= 0.72;
  f.perfectHooked = isPerfect;
  state.combo = isPerfect ? state.combo + 1 : 1;

  const spot = state.currentSpot;
  const tide = getTideAtProgress(state.dayProgress);
  const gear = getGearBonuses(state);
  const species = pickSpeciesForCast(state.rng, spot, tide, gear.bait, gear.lure, f.castDepthRatio);

  const [minW, maxW] = species.weightRange;
  const weightRoll = Math.pow(state.rng.next(), species.rarity === 'legendary' ? 1.2 : 1.0);
  const weight = Number(lerp(minW, maxW, weightRoll).toFixed(2));

  f.hookedSpecies = species;
  f.hookedWeight = weight;

  const startDist = clamp((f.bobber.x - layout.minCastX) / Math.max(1, layout.maxCastX - layout.minCastX), 0.25, 0.92);
  const startDepth = species.depth === 'shallow' ? 0.24 : species.depth === 'mid' ? 0.48 : 0.72;
  const maxStam = Math.round(species.stamina * (0.92 + (weight / maxW) * 0.22));

  f.fish = {
    x: f.bobber.x,
    y: layout.waterY + startDepth * layout.waterDepth,
    vx: 0,
    vy: 0,
    facing: 1,
    dist: startDist,
    depthRatio: startDepth,
    stamina: isPerfect ? Math.round(maxStam * 0.86) : maxStam,
    maxStamina: maxStam,
    behavior: 'pulling',
    behaviorTimer: 1.05,
    leapProgress: 0,
    leapPeak: species.rarity === 'legendary' ? 118 : 88,
    tailPhase: 0,
  };

  f.tension = 0.48;
  f.overTensionTimer = 0;
  f.slackTimer = 0;
  f.phase = 'FIGHT';

  spawnSplashParticles(f, f.bobber.x, layout.waterY, 18, 175, '#e8fbff');
  spawnRipple(f, f.bobber.x, layout.waterY, 64, 'rgba(255, 224, 130, 0.9)');
  spawnFloatingCue(
    f,
    f.bobber.x,
    layout.waterY - 28,
    isPerfect ? `PERFECT HOOK! x${state.combo}` : 'HOOKED!',
    isPerfect ? '#ffe27a' : '#8df7cb'
  );
  soundEngine.playHookStrike(isPerfect);
  return { event: 'hooked', perfect: isPerfect, species };
}

export function updateFightSimulation(state, layout, dt, isReelingInput) {
  const f = state.fight;
  const gear = getGearBonuses(state);
  const tide = getTideAtProgress(state.dayProgress);

  // Update ambient swimming silhouettes
  for (let i = 0; i < f.ambientFish.length; i += 1) {
    const af = f.ambientFish[i];
    af.phase += dt * (3.2 + af.speed * 0.06);
    if (f.phase === 'WAITING' && Math.abs(af.x - f.bobber.x) < 170) {
      af.facing = f.bobber.x > af.x ? 1 : -1;
      af.x += af.facing * af.speed * 1.15 * dt;
    } else {
      af.x += af.facing * af.speed * dt;
      if (af.x < layout.minCastX - 24) af.facing = 1;
      if (af.x > layout.maxCastX - 8) af.facing = -1;
    }
  }

  // Update ripples, particles, floating cues
  for (let i = f.ripples.length - 1; i >= 0; i -= 1) {
    const r = f.ripples[i];
    r.r += dt * 44;
    r.alpha = clamp(1 - r.r / r.maxR, 0, 1);
    if (r.r >= r.maxR) f.ripples.splice(i, 1);
  }
  for (let i = f.particles.length - 1; i >= 0; i -= 1) {
    const p = f.particles[i];
    p.vy += 380 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) f.particles.splice(i, 1);
  }
  for (let i = f.floatingCues.length - 1; i >= 0; i -= 1) {
    const c = f.floatingCues[i];
    c.y -= dt * 26;
    c.life -= dt;
    if (c.life <= 0) f.floatingCues.splice(i, 1);
  }
  if (f.screenShake > 0) f.screenShake = Math.max(0, f.screenShake - dt * 16);

  if (f.phase === 'CHARGING') {
    f.chargePower += f.chargeDir * dt * 1.15;
    if (f.chargePower >= 1) {
      f.chargePower = 1;
      f.chargeDir = -1;
    } else if (f.chargePower <= 0.12) {
      f.chargePower = 0.12;
      f.chargeDir = 1;
    }
    return null;
  }

  if (f.phase === 'CASTING') {
    f.bobber.flightT += dt * 1.75;
    const t = clamp(f.bobber.flightT, 0, 1);
    f.bobber.x = lerp(f.bobber.startX, f.bobber.targetX, t);
    const arcLift = Math.sin(t * Math.PI) * 135;
    f.bobber.y = lerp(f.bobber.startY, layout.waterY, t) - arcLift;

    if (t >= 1) {
      f.bobber.y = layout.waterY;
      f.phase = 'WAITING';
      const rateMult = (1 + gear.bait.biteRateBonus) * tide.biteSpeed;
      f.waitTimer = state.rng.range(1.5, 3.3) / rateMult;
      f.nibblesLeft = state.rng.int(1, 2);
      f.nibbleTimer = f.waitTimer * 0.55;
      spawnRipple(f, f.bobber.x, layout.waterY, 54);
      spawnSplashParticles(f, f.bobber.x, layout.waterY, 10, 110);
      soundEngine.playBobberPlop();
    }
    return null;
  }

  if (f.phase === 'WAITING') {
    // Gentle wind drift
    f.bobber.x = clamp(f.bobber.x + state.windDir * state.windSpeed * 2.4 * dt, layout.minCastX, layout.maxCastX);
    f.bobber.dip = lerp(f.bobber.dip, 0, dt * 7);

    f.nibbleTimer -= dt;
    if (f.nibbleTimer <= 0 && f.nibblesLeft > 0) {
      f.nibblesLeft -= 1;
      f.nibbleTimer = state.rng.range(0.55, 0.95);
      f.bobber.dip = 8;
      spawnRipple(f, f.bobber.x, layout.waterY, 34, 'rgba(255, 240, 175, 0.72)');
      soundEngine.playNibbleTick();
    }

    f.waitTimer -= dt;
    if (f.waitTimer <= 0) {
      f.phase = 'BITE';
      f.biteDuration = 1.25 * gear.hookWindowMult;
      f.biteTimer = f.biteDuration;
      f.bobber.dip = 16;
      spawnRipple(f, f.bobber.x, layout.waterY, 68, 'rgba(244, 193, 82, 0.95)');
      soundEngine.playBiteDing();
    }
    return null;
  }

  if (f.phase === 'BITE') {
    f.biteTimer -= dt;
    f.bobber.dip = 14 + Math.sin(f.biteTimer * 26) * 4;
    if (f.biteTimer <= 0) {
      f.phase = 'IDLE';
      f.bobber.dip = 0;
      state.combo = 0;
      spawnFloatingCue(f, f.bobber.x, layout.waterY - 22, 'BITE SLIPPED AWAY', '#ffb8b0');
      return { event: 'missed' };
    }
    return null;
  }

  if (f.phase === 'FIGHT') {
    const fish = f.fish;
    const sp = f.hookedSpecies;
    fish.tailPhase += dt * (fish.behavior === 'tired' ? 5 : 15);
    fish.behaviorTimer -= dt;

    if (fish.behavior === 'leaping') {
      fish.leapProgress += dt * 1.18;
      if (fish.leapProgress >= 1) {
        fish.leapProgress = 0;
        fish.behavior = 'tired';
        fish.behaviorTimer = 1.5;
        fish.y = layout.waterY + fish.depthRatio * layout.waterDepth;
        spawnSplashParticles(f, fish.x, layout.waterY, 22, 195, '#e8fbff');
        spawnRipple(f, fish.x, layout.waterY, 76);
        soundEngine.playSplash(0.85);
        f.screenShake = sp.rarity === 'legendary' ? 6.5 : sp.rarity === 'epic' ? 4 : 2;
      } else {
        const arc = Math.sin(fish.leapProgress * Math.PI);
        fish.y = layout.waterY - arc * fish.leapPeak;
        fish.x = clamp(fish.x + dt * 26 * fish.facing, layout.minCastX - 24, layout.maxCastX - 18);
      }
    } else {
      if (fish.behaviorTimer <= 0) {
        const roll = state.rng.next();
        if (roll < sp.leapChance * 0.45 && fish.depthRatio < 0.65) {
          fish.behavior = 'leaping';
          fish.leapProgress = 0;
          fish.behaviorTimer = 1.0;
          spawnSplashParticles(f, fish.x, layout.waterY, 16, 160, '#dff7ff');
          soundEngine.playSplash(0.65);
          f.screenShake = sp.rarity === 'legendary' ? 5 : 2.5;
        } else if (roll < 0.42 + sp.aggression * 0.32) {
          fish.behavior = 'pulling';
          fish.behaviorTimer = state.rng.range(1.1, 1.9);
          fish.facing = 1;
        } else if (roll < 0.62 + sp.aggression * 0.25) {
          fish.behavior = 'diving';
          fish.behaviorTimer = state.rng.range(0.9, 1.5);
          fish.facing = state.rng.next() > 0.35 ? 1 : -1;
        } else {
          fish.behavior = 'tired';
          fish.behaviorTimer = state.rng.range(1.3, 2.2);
          fish.facing = -1;
        }
      }

      const greenCenter = 0.5;
      const halfGreen = gear.rod.greenWidth * 0.5;
      const inGreen = Math.abs(f.tension - greenCenter) <= halfGreen;

      if (isReelingInput) {
        const surgePenalty = fish.behavior === 'pulling' ? 1.05 : fish.behavior === 'diving' ? 0.72 : 0.34;
        const tensionRise = (surgePenalty / gear.rod.tensionResist) * (0.75 + sp.aggression * 0.45);
        f.tension = clamp(f.tension + tensionRise * dt, 0, 1);

        const pullDelta = (fish.behavior === 'tired' ? 0.21 : fish.behavior === 'diving' ? 0.11 : 0.03) * gear.rod.reelPower;
        fish.dist = clamp(fish.dist - pullDelta * dt, 0.04, 1.08);
        fish.facing = -1;

        const stamDrain = (fish.behavior === 'tired' ? 22 : 12) * gear.rod.reelPower * (inGreen ? 1.35 : 0.9);
        fish.stamina = Math.max(0, fish.stamina - stamDrain * dt);
        soundEngine.playReelClick(f.tension);
      } else {
        const coolRate = fish.behavior === 'tired' ? 0.56 : fish.behavior === 'pulling' ? 0.28 : 0.4;
        f.tension = clamp(f.tension - coolRate * dt, 0, 1);

        if (fish.behavior === 'pulling') {
          fish.dist = clamp(fish.dist + (0.09 + sp.aggression * 0.07) * dt, 0.04, 1.08);
          fish.facing = 1;
        } else if (fish.behavior === 'diving') {
          fish.depthRatio = clamp(fish.depthRatio + 0.18 * dt, 0.2, 0.9);
        }
        fish.stamina = Math.max(0, fish.stamina - (inGreen ? 5.5 : 2.0) * dt);
      }

      // Gently guide vertical depth & horizontal x from normalized dist
      const targetDepth = fish.behavior === 'diving' ? 0.82 : fish.behavior === 'tired' ? 0.34 : 0.46;
      fish.depthRatio = lerp(fish.depthRatio, targetDepth, dt * 1.4);
      fish.x = lerp(layout.pierEndX + 28, layout.maxCastX - 18, fish.dist);
      fish.y = layout.waterY + fish.depthRatio * layout.waterDepth;
    }

    // Reeling while leaping spikes tension faster
    if (fish.behavior === 'leaping' && isReelingInput) {
      f.tension = clamp(f.tension + (0.75 / gear.rod.tensionResist) * dt, 0, 1);
    }

    // Check line snap or escape
    if (f.tension >= 0.985) {
      f.overTensionTimer += dt;
      if (f.overTensionTimer >= 0.45) {
        f.phase = 'IDLE';
        state.combo = 0;
        spawnSplashParticles(f, fish.x, layout.waterY, 14, 140);
        spawnFloatingCue(f, fish.x, layout.waterY - 26, 'LINE SNAPPED!', '#ff7673');
        soundEngine.playLineSnap();
        return { event: 'snapped', species: sp };
      }
    } else {
      f.overTensionTimer = Math.max(0, f.overTensionTimer - dt * 2);
    }

    if (f.tension <= 0.03 || fish.dist >= 1.05) {
      f.slackTimer += dt;
      if (f.slackTimer >= 1.35) {
        f.phase = 'IDLE';
        state.combo = 0;
        spawnFloatingCue(f, fish.x, layout.waterY - 26, 'FISH ESCAPED!', '#ffbe7b');
        return { event: 'escaped', species: sp };
      }
    } else {
      f.slackTimer = Math.max(0, f.slackTimer - dt * 2);
    }

    // Check catch landing!
    if (fish.stamina <= 0 && fish.dist <= 0.24 && fish.behavior !== 'leaping') {
      f.phase = 'IDLE';
      spawnSplashParticles(f, layout.pierEndX + 20, layout.waterY, 20, 165, '#fff6cc');
      return {
        event: 'caught',
        species: sp,
        weight: f.hookedWeight,
        perfect: f.perfectHooked,
      };
    }
  }

  return null;
}
