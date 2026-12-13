/**
 * Layered Canvas 2D lake renderer for Glasswater Ledger.
 * Draws atmospheric sky, parallax mountains, glassy water caustics, spot landmarks,
 * angler/rod bend, sag/taut line physics, species silhouettes, and leaping fish.
 */

import { clamp, lerp } from './rng.js';
import { drawFishSpecies } from './species.js';
import { getTimePalette } from './spots.js';
import { getGearBonuses } from './gear.js';
import { computeCastTarget, getRodTip } from './fight.js';

export function drawSkyAndMountains(ctx, layout, palette, spot, state, timeSec) {
  const { width, waterY } = layout;

  // Sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, waterY);
  skyGrad.addColorStop(0, palette.skyTop);
  skyGrad.addColorStop(0.58, palette.skyMid);
  skyGrad.addColorStop(1, palette.skyHorizon);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, waterY + 2);

  // Stars during dawn, dusk, moonrise
  if (palette.starAlpha > 0.04) {
    ctx.save();
    for (let i = 0; i < 65; i += 1) {
      const sx = ((i * 197 + 43) % 1000) / 1000 * width;
      const sy = ((i * 313 + 17) % 1000) / 1000 * (waterY * 0.72);
      const twinkle = 0.55 + 0.45 * Math.sin(timeSec * 2.1 + i * 1.7);
      ctx.globalAlpha = palette.starAlpha * twinkle;
      ctx.fillStyle = i % 7 === 0 ? '#ffe5a3' : '#e4f0ff';
      const r = i % 9 === 0 ? 1.8 : 1.15;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Sun / Moon arc across dayProgress (0..1)
  const isNight = state.dayProgress >= 0.73;
  const arcT = isNight
    ? clamp((state.dayProgress - 0.73) / 0.27, 0.08, 0.92)
    : clamp(state.dayProgress / 0.73, 0.05, 0.95);
  const orbX = lerp(width * 0.2, width * 0.84, arcT);
  const orbY = waterY - 38 - Math.sin(arcT * Math.PI) * (waterY * 0.56);
  const orbR = isNight ? 24 : 28;

  ctx.save();
  const halo = ctx.createRadialGradient(orbX, orbY, orbR * 0.3, orbX, orbY, orbR * 4.2);
  halo.addColorStop(0, palette.sunColor);
  halo.addColorStop(0.35, isNight ? 'rgba(180, 214, 255, 0.32)' : 'rgba(255, 204, 128, 0.38)');
  halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(orbX, orbY, orbR * 4.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = palette.sunColor;
  ctx.beginPath();
  ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
  ctx.fill();
  if (isNight) {
    ctx.fillStyle = palette.skyTop;
    ctx.beginPath();
    ctx.arc(orbX + 8, orbY - 5, orbR * 0.84, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Drifting clouds
  ctx.save();
  ctx.globalAlpha = isNight ? 0.16 : 0.26;
  ctx.fillStyle = palette.skyHorizon;
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 290 + timeSec * (6 + i * 1.2)) % (width + 240)) - 120;
    const cy = 62 + (i % 3) * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy - 7, 46, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Far mountain range
  drawMountainLayer(ctx, width, waterY, 0.26, spot.mountainTint, 0.55, [
    [0, 0.72], [0.14, 0.42], [0.29, 0.62], [0.46, 0.25], [0.62, 0.54], [0.78, 0.3], [0.92, 0.56], [1, 0.44],
  ]);

  // Mid pine ridge
  drawMountainLayer(ctx, width, waterY, 0.17, '#192c3b', 0.82, [
    [0, 0.82], [0.18, 0.64], [0.35, 0.75], [0.54, 0.52], [0.71, 0.72], [0.88, 0.48], [1, 0.68],
  ]);

  // Spot-specific shoreline silhouettes on far right bluff
  if (spot.feature === 'chapel') {
    ctx.save();
    ctx.fillStyle = '#152236';
    const bx = width * 0.84;
    ctx.fillRect(bx - 16, waterY - 52, 32, 52);
    ctx.beginPath();
    ctx.moveTo(bx - 20, waterY - 52);
    ctx.lineTo(bx, waterY - 82);
    ctx.lineTo(bx + 20, waterY - 52);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 198, 108, 0.55)';
    ctx.beginPath();
    ctx.arc(bx, waterY - 34, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (spot.feature === 'glacier') {
    ctx.save();
    ctx.fillStyle = 'rgba(196, 238, 255, 0.46)';
    ctx.beginPath();
    ctx.moveTo(width * 0.68, waterY);
    ctx.lineTo(width * 0.75, waterY - 48);
    ctx.lineTo(width * 0.84, waterY - 22);
    ctx.lineTo(width * 0.93, waterY - 62);
    ctx.lineTo(width, waterY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Morning / twilight mist strip along horizon
  if (palette.fogAlpha > 0.05) {
    ctx.save();
    const mistGrad = ctx.createLinearGradient(0, waterY - 36, 0, waterY + 6);
    mistGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    mistGrad.addColorStop(1, `rgba(225, 238, 248, ${palette.fogAlpha})`);
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, waterY - 36, width, 42);
    ctx.restore();
  }

  return { orbX, orbY, isNight };
}

function drawMountainLayer(ctx, width, waterY, maxHeightRatio, color, alpha, points) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, waterY + 2);
  for (let i = 0; i < points.length; i += 1) {
    const px = points[i][0] * width;
    const py = waterY - (1 - points[i][1]) * (waterY * maxHeightRatio * 2.2);
    ctx.lineTo(px, py);
  }
  ctx.lineTo(width, waterY + 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawWaterLayers(ctx, layout, palette, spot, orbInfo, timeSec) {
  const { width, height, waterY, floorY, waterDepth } = layout;

  // Layered crystal-clear alpine lake gradient
  const waterGrad = ctx.createLinearGradient(0, waterY, 0, height);
  waterGrad.addColorStop(0, palette.waterTop);
  waterGrad.addColorStop(0.45, palette.waterMid);
  waterGrad.addColorStop(1, palette.waterDeep);
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, waterY, width, height - waterY);

  // Sun / Moon column shimmer on water
  ctx.save();
  const shimmerAlpha = orbInfo.isNight ? 0.22 : 0.28;
  for (let i = 0; i < 14; i += 1) {
    const sy = waterY + 6 + i * 11;
    if (sy > floorY) break;
    const w = (28 + Math.sin(timeSec * 2.3 + i) * 14) * (1 - i / 18);
    ctx.globalAlpha = shimmerAlpha * (1 - i / 15);
    ctx.fillStyle = palette.sunColor;
    ctx.fillRect(orbInfo.orbX - w * 0.5 + Math.sin(timeSec * 1.8 + i) * 6, sy, w, 3);
  }
  ctx.restore();

  // Underwater diagonal light rays
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 5; i += 1) {
    const rx = width * (0.24 + i * 0.16) + Math.sin(timeSec * 0.4 + i) * 18;
    const rayGrad = ctx.createLinearGradient(rx, waterY, rx + 70, floorY);
    rayGrad.addColorStop(0, orbInfo.isNight ? 'rgba(130, 196, 255, 0.12)' : 'rgba(255, 244, 198, 0.16)');
    rayGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(rx - 22, waterY);
    ctx.lineTo(rx + 26, waterY);
    ctx.lineTo(rx + 110, floorY);
    ctx.lineTo(rx + 15, floorY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Spot-specific underwater structures
  drawSpotUnderwaterDecor(ctx, layout, spot, palette, timeSec);

  // Lake bed rocks & pebbles
  ctx.save();
  ctx.fillStyle = 'rgba(5, 14, 22, 0.65)';
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width; x += 48) {
    const ridge = floorY + 12 + Math.sin(x * 0.025) * 9 + Math.cos(x * 0.07) * 5;
    ctx.lineTo(x, ridge);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Glassy surface line & gentle waves
  ctx.save();
  ctx.strokeStyle = 'rgba(232, 248, 255, 0.52)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= width; x += 24) {
    const wy = waterY + Math.sin(x * 0.03 + timeSec * 2.2) * 2.2;
    if (x === 0) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.stroke();

  // Subtle depth zone guides on right edge (Shallow / Mid / Deep)
  ctx.fillStyle = 'rgba(215, 238, 248, 0.34)';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('SHALLOW', width - 12, waterY + waterDepth * 0.22);
  ctx.fillText('MID', width - 12, waterY + waterDepth * 0.54);
  ctx.fillText('DEEP', width - 12, waterY + waterDepth * 0.84);
  ctx.restore();
}

function drawSpotUnderwaterDecor(ctx, layout, spot, palette, timeSec) {
  const { width, waterY, floorY, pierEndX } = layout;
  ctx.save();

  if (spot.feature === 'reeds') {
    ctx.strokeStyle = '#386b54';
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i += 1) {
      const rx = pierEndX + 26 + i * 16 + (i > 6 ? width * 0.45 : 0);
      if (rx > width - 20) continue;
      const sway = Math.sin(timeSec * 1.7 + i) * 7;
      ctx.beginPath();
      ctx.moveTo(rx, waterY + 46);
      ctx.quadraticCurveTo(rx + sway * 0.5, waterY - 8, rx + sway, waterY - 42 - (i % 3) * 10);
      ctx.stroke();
    }
  } else if (spot.feature === 'kelp') {
    for (let i = 0; i < 11; i += 1) {
      const kx = pierEndX + 80 + i * ((width - pierEndX - 120) / 11);
      const topY = waterY + 42 + (i % 3) * 28;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(42, 148, 114, 0.48)' : 'rgba(65, 179, 134, 0.42)';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(kx, floorY + 12);
      ctx.bezierCurveTo(
        kx + Math.sin(timeSec + i) * 24,
        lerp(floorY, topY, 0.4),
        kx - Math.cos(timeSec * 1.2 + i) * 22,
        lerp(floorY, topY, 0.75),
        kx + Math.sin(timeSec * 1.4 + i) * 14,
        topY
      );
      ctx.stroke();
    }
  } else if (spot.feature === 'chapel') {
    ctx.fillStyle = 'rgba(18, 30, 52, 0.55)';
    const ax = width * 0.58;
    ctx.fillRect(ax - 75, waterY + 75, 22, floorY - waterY - 50);
    ctx.fillRect(ax + 53, waterY + 75, 22, floorY - waterY - 50);
    ctx.beginPath();
    ctx.arc(ax, waterY + 80, 64, Math.PI, 0);
    ctx.lineWidth = 18;
    ctx.strokeStyle = 'rgba(24, 38, 66, 0.55)';
    ctx.stroke();
    // Stained glass shimmer
    ctx.fillStyle = 'rgba(219, 128, 182, 0.16)';
    ctx.beginPath();
    ctx.arc(ax, waterY + 76, 36, 0, Math.PI * 2);
    ctx.fill();
  } else if (spot.feature === 'glacier') {
    ctx.fillStyle = 'rgba(182, 239, 255, 0.32)';
    for (let i = 0; i < 3; i += 1) {
      const ix = width * (0.44 + i * 0.22);
      ctx.beginPath();
      ctx.moveTo(ix - 48, waterY);
      ctx.lineTo(ix - 24, waterY - 12);
      ctx.lineTo(ix + 34, waterY - 8);
      ctx.lineTo(ix + 54, waterY + 2);
      ctx.lineTo(ix + 22, waterY + 46);
      ctx.lineTo(ix - 30, waterY + 34);
      ctx.closePath();
      ctx.fill();
    }
  } else if (spot.feature === 'moonpool') {
    // Glowing crater runes & floating bioluminescent motes
    ctx.fillStyle = 'rgba(117, 247, 225, 0.35)';
    for (let i = 0; i < 22; i += 1) {
      const mx = pierEndX + 50 + ((i * 97) % Math.max(200, width - pierEndX - 80));
      const my = waterY + 25 + ((i * 53 + timeSec * 14) % Math.max(80, floorY - waterY - 30));
      ctx.beginPath();
      ctx.arc(mx, my, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    // Floating lotus pads
    for (let i = 0; i < 4; i += 1) {
      const lx = width * (0.42 + i * 0.15);
      ctx.fillStyle = 'rgba(42, 108, 118, 0.72)';
      ctx.beginPath();
      ctx.ellipse(lx, waterY + 2, 22, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(159, 245, 234, 0.85)';
      ctx.beginPath();
      ctx.arc(lx, waterY - 3, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Hanging lanterns on far water posts for Lantern Pier & Moonpool
  if (spot.lanternCount >= 2 && palette.lanternGlow > 0.15) {
    const posts = spot.lanternCount;
    for (let i = 0; i < posts; i += 1) {
      const lx = pierEndX + 180 + i * 195;
      if (lx > width - 70) break;
      ctx.fillStyle = '#211c18';
      ctx.fillRect(lx - 3, waterY - 76, 6, 95);
      ctx.fillRect(lx - 3, waterY - 76, 22, 4);
      drawPaperLantern(ctx, lx + 17, waterY - 62, palette.lanternGlow, waterY, timeSec + i);
    }
  }

  ctx.restore();
}

function drawPaperLantern(ctx, x, y, glow, waterY, phase) {
  const sway = Math.sin(phase * 1.9) * 2.2;
  const lx = x + sway;
  ctx.save();
  const halo = ctx.createRadialGradient(lx, y, 2, lx, y, 42 * glow);
  halo.addColorStop(0, `rgba(255, 196, 94, ${0.65 * glow})`);
  halo.addColorStop(1, 'rgba(255, 150, 50, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(lx, y, 42 * glow, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffbe59';
  ctx.beginPath();
  ctx.ellipse(lx, y, 7, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6b2a10';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Warm water glow & shimmering reflections below lantern
  const reflGrad = ctx.createRadialGradient(lx, waterY + 12, 2, lx, waterY + 28, 68);
  reflGrad.addColorStop(0, `rgba(255, 204, 102, ${0.42 * glow})`);
  reflGrad.addColorStop(0.5, `rgba(255, 160, 56, ${0.22 * glow})`);
  reflGrad.addColorStop(1, 'rgba(255, 140, 40, 0)');
  ctx.fillStyle = reflGrad;
  ctx.beginPath();
  ctx.ellipse(lx, waterY + 26, 44, 52, 0, 0, Math.PI * 2);
  ctx.fill();

  for (let r = 0; r < 9; r += 1) {
    const rw = Math.max(5, 28 - r * 2.3 + Math.sin(phase * 2.7 + r) * 3.5);
    const rx = lx - rw * 0.5 + Math.sin(phase * 3.1 + r * 0.9) * (3 + r * 0.45);
    const ry = waterY + 5 + r * 10;
    ctx.globalAlpha = (0.62 - r * 0.055) * glow;
    ctx.fillStyle = r < 3 ? '#ffe18c' : '#ffa73b';
    ctx.fillRect(rx, ry, rw, r < 3 ? 3.5 : 2.5);
  }
  ctx.restore();
}

export function drawFishShadows(ctx, layout, fight, palette, timeSec) {
  const { waterY } = layout;

  // Ambient swimming silhouettes under the water surface
  for (let i = 0; i < fight.ambientFish.length; i += 1) {
    const af = fight.ambientFish[i];
    const isBiolum = af.species.pattern === 'biolum' || af.species.rarity === 'legendary';
    const alpha = clamp(0.64 - af.depthRatio * 0.25, 0.28, 0.65);
    const silColor = isBiolum && palette.lanternGlow > 0.5
      ? `rgba(76, 178, 214, ${alpha})`
      : `rgba(8, 22, 36, ${alpha})`;

    drawFishSpecies(ctx, af.species, af.x, af.y, af.size, {
      facing: af.facing,
      silhouette: true,
      silhouetteColor: silColor,
      phase: af.phase,
    });
  }

  // Hooked fish on the end of the line
  if (fight.phase === 'FIGHT' && fight.hookedSpecies) {
    const f = fight.fish;
    const sp = fight.hookedSpecies;
    const baseSize = (sp.rarity === 'legendary' ? 112 : sp.rarity === 'epic' ? 76 : sp.rarity === 'rare' ? 60 : 48) * (f.scaleMult || 1);
    const isLeaping = f.behavior === 'leaping';

    let angle = 0;
    if (isLeaping) {
      angle = Math.cos(f.leapProgress * Math.PI) * -0.85 * f.facing;
    } else if (f.behavior === 'diving') {
      angle = 0.45 * f.facing;
    } else if (f.behavior === 'pulling') {
      angle = -0.15 * f.facing;
    }

    // Wake rings when fish thrashes near surface
    if (f.y < waterY + 45 && !isLeaping) {
      ctx.save();
      ctx.strokeStyle = f.behavior === 'pulling' ? 'rgba(255, 138, 120, 0.72)' : 'rgba(220, 248, 255, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(f.x, waterY + 2, 26 + Math.sin(timeSec * 12) * 5, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Frothy breach splash crown under leaping fish
    if (isLeaping && f.y < waterY + 10) {
      drawLeapSplashCrown(ctx, f.x, waterY, baseSize, timeSec);
    }

    // Subtle urgency aura when fish is surging (teaches player to ease off!)
    if (f.behavior === 'pulling') {
      ctx.save();
      ctx.strokeStyle = 'rgba(242, 95, 92, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, baseSize * 0.62, baseSize * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    drawFishSpecies(ctx, sp, f.x, f.y, baseSize, {
      facing: f.facing,
      angle,
      phase: f.tailPhase,
      glow: isLeaping ? 1 : 0.4,
    });
  }
}

export function drawAnglerAndRod(ctx, layout, fight, gear, palette, timeSec) {
  const { pierEndX, pierDeckY, height, anglerX, anglerY, waterY } = layout;

  // Pier pilings extending into water
  ctx.save();
  ctx.fillStyle = '#291c15';
  for (let px = 28; px < pierEndX; px += 52) {
    ctx.fillRect(px, pierDeckY + 4, 14, height - pierDeckY);
    // Water reflection shadow under piling
    ctx.fillStyle = 'rgba(8, 16, 26, 0.38)';
    ctx.fillRect(px - 2, waterY, 18, 42);
    ctx.fillStyle = '#291c15';
  }

  // Pier deck planks
  ctx.fillStyle = '#4a3222';
  ctx.fillRect(0, pierDeckY, pierEndX + 8, 13);
  ctx.fillStyle = '#6b4932';
  ctx.fillRect(0, pierDeckY, pierEndX + 8, 5);

  // Pier lantern post
  const postX = 34;
  ctx.fillStyle = '#2e2017';
  ctx.fillRect(postX, pierDeckY - 84, 7, 84);
  ctx.fillRect(postX, pierDeckY - 84, 24, 5);
  drawPaperLantern(ctx, postX + 22, pierDeckY - 68, Math.max(0.35, palette.lanternGlow), waterY, timeSec);

  // Woven creel & ledger box on pier
  ctx.fillStyle = '#755233';
  ctx.fillRect(pierEndX - 96, pierDeckY - 18, 24, 18);
  ctx.strokeStyle = '#9c7149';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pierEndX - 96, pierDeckY - 18, 24, 18);

  // Angler figure (ledger-keeper in harbour coat & wide-brim hat)
  const brace = fight.phase === 'FIGHT' ? clamp(fight.tension * 0.22, 0, 0.22) : 0;
  ctx.save();
  ctx.translate(anglerX, anglerY);
  ctx.rotate(-brace);

  // Legs / boots
  ctx.fillStyle = '#182433';
  ctx.fillRect(-7, -22, 6, 22);
  ctx.fillRect(2, -22, 6, 22);

  // Coat torso
  ctx.fillStyle = '#2d475e';
  ctx.beginPath();
  ctx.moveTo(-11, -20);
  ctx.lineTo(-9, -48);
  ctx.lineTo(11, -48);
  ctx.lineTo(13, -18);
  ctx.closePath();
  ctx.fill();

  // Warm scarf
  ctx.fillStyle = '#d9783b';
  ctx.fillRect(-8, -50, 18, 5);

  // Head & hat
  ctx.fillStyle = '#e8c19e';
  ctx.beginPath();
  ctx.arc(1, -56, 7.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#33251a';
  ctx.beginPath();
  ctx.ellipse(1, -61, 14, 3.2, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1, -62, 7.5, Math.PI, 0);
  ctx.fill();

  // Arm holding rod
  ctx.strokeStyle = '#2d475e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, -42);
  ctx.lineTo(16, -36);
  ctx.stroke();
  ctx.restore();

  // Fishing rod with dynamic bend
  const tip = getRodTip(layout, fight, gear);
  const ctrlX = lerp(tip.baseX, tip.tipX, 0.56);
  const ctrlY = lerp(tip.baseY, tip.tipY, 0.36) - 10 * (1 - tip.bend);

  ctx.strokeStyle = gear.rod.color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tip.baseX, tip.baseY);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tip.tipX, tip.tipY);
  ctx.stroke();

  ctx.strokeStyle = gear.rod.tipColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lerp(ctrlX, tip.tipX, 0.45), lerp(ctrlY, tip.tipY, 0.45));
  ctx.lineTo(tip.tipX, tip.tipY);
  ctx.stroke();

  ctx.restore();
}

export function drawLineAndBobber(ctx, layout, fight, gear, state, timeSec) {
  const tip = getRodTip(layout, fight, gear);

  // Ripples on water surface
  ctx.save();
  for (let i = 0; i < fight.ripples.length; i += 1) {
    const r = fight.ripples[i];
    ctx.globalAlpha = r.alpha;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y + 1, r.r, r.r * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // IDLE / CHARGING cast preview arc
  if (fight.phase === 'IDLE' || fight.phase === 'CHARGING') {
    const targetX = computeCastTarget(state, layout);
    ctx.save();
    for (let i = 1; i <= 10; i += 1) {
      const t = i / 11;
      const px = lerp(tip.tipX, targetX, t);
      const py = lerp(tip.tipY, layout.waterY, t) - Math.sin(t * Math.PI) * 95;
      ctx.globalAlpha = 0.25 + (1 - Math.abs(t - 0.5)) * 0.45;
      ctx.fillStyle = fight.phase === 'CHARGING' ? '#ffe082' : '#d6f0ff';
      ctx.beginPath();
      ctx.arc(px, py, fight.phase === 'CHARGING' ? 3 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Target landing ring on water
    ctx.globalAlpha = 0.72;
    ctx.strokeStyle = fight.phase === 'CHARGING' ? '#f4c152' : '#8ce3f5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(targetX, layout.waterY + 2, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Charge power bar next to angler
    if (fight.phase === 'CHARGING') {
      const bx = layout.anglerX - 28;
      const by = layout.anglerY - 82;
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = 'rgba(10, 20, 32, 0.86)';
      ctx.fillRect(bx, by, 12, 68);
      const fillH = 64 * fight.chargePower;
      ctx.fillStyle = fight.chargePower > 0.8 ? '#f4c152' : '#3cd49b';
      ctx.fillRect(bx + 2, by + 66 - fillH, 8, fillH);
      ctx.strokeStyle = '#f4c152';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, 12, 68);
    }
    ctx.restore();
  }

  // Active fishing line & bobber
  if (fight.phase === 'CASTING' || fight.phase === 'WAITING' || fight.phase === 'BITE' || fight.phase === 'FIGHT') {
    const endX = fight.phase === 'FIGHT'
      ? fight.fish.x + fight.fish.facing * 24
      : fight.bobber.x;
    const endY = fight.phase === 'FIGHT'
      ? fight.fish.y - 4
      : fight.bobber.y + fight.bobber.dip;

    ctx.save();
    if (fight.phase === 'FIGHT') {
      const vib = fight.tension > 0.72 ? Math.sin(timeSec * 60) * 2.2 : 0;
      const sag = clamp((0.65 - fight.tension) * 54, 0, 36);
      const midX = lerp(tip.tipX, endX, 0.5);
      const midY = lerp(tip.tipY, endY, 0.5) + sag + vib;

      ctx.strokeStyle = fight.tension > 0.82
        ? '#ff6b66'
        : fight.tension > 0.35
          ? '#fff3c4'
          : '#a8d5e5';
      ctx.lineWidth = fight.tension > 0.75 ? 2.4 : 1.8;
      ctx.beginPath();
      ctx.moveTo(tip.tipX, tip.tipY);
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();

      // Surface splash/bobber wake along the line during fight when line enters water
      if (endY > layout.waterY + 6) {
        const surfT = clamp((layout.waterY - tip.tipY) / Math.max(1, endY - tip.tipY), 0.15, 0.85);
        const wakeX = lerp(tip.tipX, endX, surfT);
        drawBobberSprite(ctx, wakeX, layout.waterY + 2, 0.85);
      }
    } else {
      const sag = fight.phase === 'WAITING' ? 22 : 8;
      const midX = lerp(tip.tipX, endX, 0.5);
      const midY = lerp(tip.tipY, endY, 0.5) + sag;
      ctx.strokeStyle = 'rgba(235, 246, 255, 0.82)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tip.tipX, tip.tipY);
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();

      drawBobberSprite(ctx, fight.bobber.x, fight.bobber.y + fight.bobber.dip, 1.0);
    }
    ctx.restore();

    // Bite timing ring & bold "!" cue
    if (fight.phase === 'BITE') {
      const ratio = clamp(fight.biteTimer / Math.max(0.01, fight.biteDuration), 0, 1);
      const bx = fight.bobber.x;
      const by = layout.waterY - 2;
      ctx.save();
      // Perfect target ring
      ctx.strokeStyle = 'rgba(60, 212, 155, 0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bx, by, 22, 0, Math.PI * 2);
      ctx.stroke();

      // Shrinking strike ring
      ctx.strokeStyle = ratio >= 0.26 && ratio <= 0.72 ? '#ffe57f' : '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(bx, by, 10 + ratio * 38, 0, Math.PI * 2);
      ctx.stroke();

      // Big "!" badge above bobber
      ctx.fillStyle = '#f4c152';
      ctx.beginPath();
      ctx.arc(bx, by - 46, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1b1204';
      ctx.font = '900 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', bx, by - 45);
      ctx.restore();
    }
  }

  // Water splash droplets
  ctx.save();
  for (let i = 0; i < fight.particles.length; i += 1) {
    const p = fight.particles[i];
    ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Floating cues
  ctx.save();
  ctx.font = '900 15px sans-serif';
  ctx.textAlign = 'center';
  for (let i = 0; i < fight.floatingCues.length; i += 1) {
    const c = fight.floatingCues[i];
    ctx.globalAlpha = clamp(c.life / c.maxLife, 0, 1);
    ctx.fillStyle = 'rgba(8, 18, 30, 0.8)';
    ctx.fillText(c.text, c.x + 1, c.y + 1);
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, c.x, c.y);
  }
  ctx.restore();
}

function drawLeapSplashCrown(ctx, x, waterY, fishSize, timeSec) {
  const spread = Math.max(36, fishSize * 0.42);
  ctx.save();

  // Bright surface foam oval
  ctx.fillStyle = 'rgba(226, 250, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(x, waterY + 2, spread * 0.95, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fanning upward spray plumes
  const plumes = [-0.85, -0.55, -0.25, 0, 0.25, 0.55, 0.85];
  for (let i = 0; i < plumes.length; i += 1) {
    const dir = plumes[i];
    const h = (26 + (i % 2) * 14 + Math.sin(timeSec * 9 + i) * 3) * (1 - Math.abs(dir) * 0.28);
    const tipX = x + dir * spread * 1.15;
    const tipY = waterY - h;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(240, 252, 255, 0.82)' : 'rgba(255, 226, 162, 0.72)';
    ctx.lineWidth = 2.6 - Math.abs(dir) * 0.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + dir * 10, waterY + 1);
    ctx.quadraticCurveTo(x + dir * spread * 0.55, waterY - h * 0.7, tipX, tipY);
    ctx.stroke();

    ctx.fillStyle = 'rgba(245, 253, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(tipX, tipY - 3, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawBobberSprite(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#f25f5c';
  ctx.beginPath();
  ctx.arc(0, -3, 6.5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#fff5dc';
  ctx.beginPath();
  ctx.arc(0, -3, 6.5, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#f4c152';
  ctx.fillRect(-1, -13, 2, 6);
  ctx.restore();
}

export function renderLakeScene(ctx, state, layout, timeSec) {
  const palette = getTimePalette(state.dayProgress, state.currentSpot);
  const gear = getGearBonuses(state);
  const shake = state.fight.screenShake;

  ctx.save();
  if (shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  }

  const orbInfo = drawSkyAndMountains(ctx, layout, palette, state.currentSpot, state, timeSec);
  drawWaterLayers(ctx, layout, palette, state.currentSpot, orbInfo, timeSec);
  drawFishShadows(ctx, layout, state.fight, palette, timeSec);
  drawAnglerAndRod(ctx, layout, state.fight, gear, palette, timeSec);
  drawLineAndBobber(ctx, layout, state.fight, gear, state, timeSec);

  ctx.restore();
}
