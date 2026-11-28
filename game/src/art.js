// Gobble Dash — every picture is drawn from code: the turkey, Farmer Hank in
// four poses, the farmyard and the kitchen, every hazard and every corn cob.
// No image files, no network.
import {
  CANVAS_W, CANVAS_H, GROUND_TOP, GROUND_BOTTOM, LANE_Y,
  FARM_SKY_TOP, FARM_SKY_BOT, FARM_GROUND, FARM_GROUND_DARK, FARM_HILL,
  FARM_GRASS, KITCHEN_SKY_TOP, KITCHEN_SKY_BOT, KITCHEN_GROUND,
  KITCHEN_GROUND_DARK, KITCHEN_HILL, KITCHEN_GRASS,
  TURKEY_BODY, TURKEY_WING, TURKEY_HEAD, TURKEY_BEAK, TURKEY_WATTLE,
  TURKEY_TAIL, FARMER_SHIRT, FARMER_OVERALLS, FARMER_HAT, FARMER_SKIN,
  ZONE_SPLIT_M,
} from './config.js';

function hexLerp(hexA, hexB, t) {
  const pa = parseInt(hexA.slice(1), 16);
  const pb = parseInt(hexB.slice(1), 16);
  const ra = (pa >> 16) & 255;
  const ga = (pa >> 8) & 255;
  const ba = pa & 255;
  const rb = (pb >> 16) & 255;
  const gb = (pb >> 8) & 255;
  const bb = pb & 255;
  const r = Math.round(ra + (rb - ra) * t);
  const g = Math.round(ga + (gb - ga) * t);
  const b = Math.round(ba + (bb - ba) * t);
  const mixed = '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  return mixed;
}

export function zoneBlend(distanceM) {
  const span = 60;
  const raw = (distanceM - (ZONE_SPLIT_M - span / 2)) / span;
  const clamped = raw < 0 ? 0 : raw;
  const blend = clamped > 1 ? 1 : clamped;
  return blend;
}

export function drawBackdrop(ctx, distanceM, scrollPx, timeS) {
  const blend = zoneBlend(distanceM);
  const skyTop = hexLerp(FARM_SKY_TOP, KITCHEN_SKY_TOP, blend);
  const skyBot = hexLerp(FARM_SKY_BOT, KITCHEN_SKY_BOT, blend);
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_TOP);
  sky.addColorStop(0, skyTop);
  sky.addColorStop(1, skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, GROUND_TOP);
  ctx.fillStyle = 'rgba(255, 244, 214, 0.9)';
  ctx.beginPath();
  ctx.arc(980, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  for (let cloud = 0; cloud < 4; cloud += 1) {
    const cx = ((cloud * 340 - scrollPx * 0.12) % 1400 + 1400) % 1400 - 120;
    const cy = 70 + cloud * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 8, 52, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const hillColour = hexLerp(FARM_HILL, KITCHEN_HILL, blend);
  ctx.fillStyle = hillColour;
  for (let hill = 0; hill < 3; hill += 1) {
    const hx = ((hill * 520 - scrollPx * 0.25) % 1500 + 1500) % 1500 - 180;
    ctx.beginPath();
    ctx.ellipse(hx, GROUND_TOP + 8, 320, 74, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  if (blend < 0.5) drawFarmProps(ctx, scrollPx, timeS);
  if (blend >= 0.5) drawKitchenProps(ctx, scrollPx);
  const groundColour = hexLerp(FARM_GROUND, KITCHEN_GROUND, blend);
  const groundDark = hexLerp(FARM_GROUND_DARK, KITCHEN_GROUND_DARK, blend);
  ctx.fillStyle = groundColour;
  ctx.fillRect(0, GROUND_TOP, CANVAS_W, GROUND_BOTTOM - GROUND_TOP);
  ctx.fillStyle = groundDark;
  for (let stripe = 0; stripe < 14; stripe += 1) {
    const sx = ((stripe * 180 - scrollPx) % 1400 + 1400) % 1400 - 160;
    ctx.fillRect(sx, GROUND_TOP + 96, 90, 8);
  }
  const grassColour = hexLerp(FARM_GRASS, KITCHEN_GRASS, blend);
  ctx.strokeStyle = grassColour;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_TOP);
  ctx.lineTo(CANVAS_W, GROUND_TOP);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  LANE_Y.forEach((laneY) => {
    ctx.beginPath();
    ctx.moveTo(0, laneY + 34);
    ctx.lineTo(CANVAS_W, laneY + 34);
    ctx.stroke();
  });
}

function drawFarmProps(ctx, scrollPx, timeS) {
  ctx.fillStyle = '#a34a2e';
  const barnX = ((980 - scrollPx * 0.4) % 1500 + 1500) % 1500 - 200;
  ctx.fillRect(barnX, 330, 170, 140);
  ctx.beginPath();
  ctx.moveTo(barnX - 14, 330);
  ctx.lineTo(barnX + 85, 258);
  ctx.lineTo(barnX + 184, 330);
  ctx.closePath();
  ctx.fillStyle = '#7d3520';
  ctx.fill();
  ctx.fillStyle = '#f2d8a0';
  ctx.fillRect(barnX + 62, 400, 46, 70);
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  const fenceX = ((420 - scrollPx * 0.6) % 1300 + 1300) % 1300 - 140;
  for (let post = 0; post < 6; post += 1) {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(fenceX + post * 46, 428, 8, 42);
  }
  ctx.fillRect(fenceX, 436, 240, 6);
  ctx.fillRect(fenceX, 454, 240, 6);
  const sway = Math.sin(timeS * 1.4) * 4;
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(120 + sway, 430);
  ctx.lineTo(150 + sway, 470);
  ctx.stroke();
}

function drawKitchenProps(ctx, scrollPx) {
  ctx.fillStyle = '#4a2e18';
  ctx.fillRect(0, 120, CANVAS_W, 16);
  ctx.fillStyle = '#c98a4e';
  for (let shelf = 0; shelf < 5; shelf += 1) {
    const px = ((shelf * 260 - scrollPx * 0.3) % 1400 + 1400) % 1400 - 100;
    ctx.beginPath();
    ctx.arc(px, 108, 26, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(px - 26, 104, 52, 10);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let tile = 0; tile < 12; tile += 1) {
    ctx.fillRect(tile * 100, 180, 46, 120);
  }
  ctx.fillStyle = '#3a2412';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('~ THE KITCHEN ~', 60, 60);
}

// The turkey: squash-and-stretch on the body, a fanning tail, legs that run.
export function drawTurkey(ctx, x, feetY, opts) {
  const squashX = opts.squashX;
  const squashY = opts.squashY;
  const runPhase = opts.runPhase;
  const crouch = opts.crouch;
  const hidden = opts.hidden;
  const blink = opts.blink;
  const dash = opts.dash;
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(squashX, squashY);
  if (hidden === true) ctx.globalAlpha = 0.92;
  const legSwing = Math.sin(runPhase) * (opts.airborne === true ? 4 : 14);
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -26);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(8, -26);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  const tailFan = crouch === true ? 0.5 : 1;
  for (let feather = 0; feather < 5; feather += 1) {
    const angle = (-0.9 + feather * 0.45) * tailFan;
    const tx = -34 + Math.cos(angle + Math.PI) * 26;
    const ty = -52 + Math.sin(angle + Math.PI) * 22;
    ctx.fillStyle = TURKEY_TAIL[feather % TURKEY_TAIL.length];
    ctx.beginPath();
    ctx.ellipse(tx, ty, 12, 26, angle, 0, Math.PI * 2);
    ctx.fill();
  }
  const bodyH = crouch === true ? 34 : 46;
  ctx.fillStyle = TURKEY_BODY;
  ctx.beginPath();
  ctx.ellipse(0, -34, 34, bodyH, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = TURKEY_WING;
  ctx.beginPath();
  ctx.ellipse(-4, -32, 20, 14, -0.5 + Math.sin(runPhase * 2) * 0.12, 0, Math.PI * 2);
  ctx.fill();
  const headY = crouch === true ? -58 : -72;
  ctx.fillStyle = TURKEY_HEAD;
  ctx.beginPath();
  ctx.arc(26, headY, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = TURKEY_BEAK;
  ctx.beginPath();
  ctx.moveTo(38, headY - 2);
  ctx.lineTo(54, headY + 3);
  ctx.lineTo(38, headY + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = TURKEY_WATTLE;
  ctx.beginPath();
  ctx.ellipse(40, headY + 12, 5, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  if (blink === false) {
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.arc(30, headY - 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (dash === true) {
    ctx.strokeStyle = 'rgba(255, 214, 90, 0.85)';
    ctx.lineWidth = 4;
    for (let streak = 0; streak < 3; streak += 1) {
      ctx.beginPath();
      ctx.moveTo(-46 - streak * 14, -58 + streak * 14);
      ctx.lineTo(-78 - streak * 14, -58 + streak * 14);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Farmer Hank: chase run, lane-searching stoop, full lunge, winded pant.
export function drawFarmer(ctx, x, feetY, pose, runPhase, searchLane) {
  ctx.save();
  ctx.translate(x, feetY);
  const bob = pose === 'chase' ? Math.abs(Math.sin(runPhase)) * -6 : 0;
  ctx.translate(0, bob);
  const legSwing = pose === 'chase' ? Math.sin(runPhase) * 16 : 4;
  ctx.strokeStyle = '#2e2a24';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -52);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  ctx.fillStyle = FARMER_OVERALLS;
  ctx.fillRect(-20, -96, 40, 48);
  ctx.fillStyle = FARMER_SHIRT;
  ctx.fillRect(-24, -122, 48, 32);
  const armSwing = pose === 'chase' ? Math.sin(runPhase) * 18 : 6;
  ctx.strokeStyle = FARMER_SHIRT;
  ctx.lineWidth = 9;
  ctx.beginPath();
  if (pose === 'lunge') {
    ctx.moveTo(18, -112);
    ctx.lineTo(52, -96);
    ctx.moveTo(-18, -112);
    ctx.lineTo(-48, -96);
  }
  if (pose === 'search') {
    ctx.moveTo(18, -112);
    ctx.lineTo(44, -84);
    ctx.moveTo(-18, -112);
    ctx.lineTo(-30, -80);
  }
  if (pose === 'pant') {
    ctx.moveTo(16, -112);
    ctx.lineTo(30, -66);
    ctx.moveTo(-16, -112);
    ctx.lineTo(-30, -66);
  }
  if (pose === 'chase') {
    ctx.moveTo(18, -112);
    ctx.lineTo(34 + armSwing, -88);
    ctx.moveTo(-18, -112);
    ctx.lineTo(-34 - armSwing, -88);
  }
  ctx.stroke();
  ctx.fillStyle = FARMER_SKIN;
  ctx.beginPath();
  ctx.arc(14, -138, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = FARMER_HAT;
  ctx.beginPath();
  ctx.ellipse(14, -150, 30, 9, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-4, -168, 36, 20);
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(24, -140, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7d4a22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (pose === 'pant') {
    ctx.arc(26, -128, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  }
  if (pose === 'search') {
    ctx.arc(26, -130, 5, 0.1 * Math.PI, 0.9 * Math.PI);
  }
  if (pose === 'lunge') {
    ctx.moveTo(18, -130);
    ctx.lineTo(34, -130);
  }
  if (pose === 'chase') {
    ctx.arc(26, -130, 5, 0.2 * Math.PI, 0.8 * Math.PI);
  }
  ctx.stroke();
  if (searchLane !== null && searchLane !== undefined) {
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('Lane ' + (searchLane + 1) + '...', -30, -182);
  }
  ctx.restore();
}

export function drawCorn(ctx, x, y, golden, bobPhase) {
  const bob = Math.sin(bobPhase) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = golden === true ? '#ffd65a' : '#f2b63a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 17, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = golden === true ? '#fff0a8' : '#ffe08a';
  for (let kernel = 0; kernel < 3; kernel += 1) {
    ctx.beginPath();
    ctx.arc(-4 + kernel * 4, -8 + kernel * 7, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#7da05c';
  ctx.beginPath();
  ctx.moveTo(-8, 12);
  ctx.lineTo(-14, 24);
  ctx.lineTo(-2, 16);
  ctx.closePath();
  ctx.fill();
  if (golden === true) {
    ctx.strokeStyle = 'rgba(255, 214, 90, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHazard(ctx, kind, x, feetY, w, h, timeS) {
  ctx.save();
  ctx.translate(x, feetY);
  if (kind === 'fence') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(-w / 2, -h, 8, h);
    ctx.fillRect(w / 2 - 8, -h, 8, h);
    ctx.fillRect(-w / 2, -h, w, 7);
    ctx.fillRect(-w / 2, -h + 26, w, 7);
  }
  if (kind === 'oven') {
    ctx.fillStyle = '#3a3f46';
    ctx.fillRect(-w / 2, -h, w, h);
    ctx.fillStyle = '#22252a';
    ctx.fillRect(-w / 2 + 10, -h + 14, w - 20, 34);
    ctx.fillStyle = '#ff9a3c';
    ctx.fillRect(-w / 2 + 16, -h + 22, w - 32, 18);
    ctx.fillStyle = '#c9cdd4';
    ctx.fillRect(-w / 2 + 8, -h - 8, w - 16, 8);
  }
  if (kind === 'mud') {
    ctx.fillStyle = '#6b4a26';
    ctx.beginPath();
    ctx.ellipse(0, -6, w / 2, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6a3e';
    ctx.beginPath();
    ctx.ellipse(-w / 4, -8, 12, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(w / 5, -5, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (kind === 'fork') {
    ctx.strokeStyle = '#c9cdd4';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -h);
    ctx.moveTo(-12, -h + 16);
    ctx.lineTo(-12, -h);
    ctx.moveTo(12, -h + 16);
    ctx.lineTo(12, -h);
    ctx.moveTo(-12, -h);
    ctx.lineTo(12, -h);
    ctx.stroke();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(-5, -12, 10, 12);
  }
  if (kind === 'pin') {
    const roll = (timeS * 420 + x) % 40;
    ctx.fillStyle = '#d8b88a';
    ctx.beginPath();
    ctx.ellipse(roll - w / 2, -15, w / 2, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(-w / 2 - 10, -19, 10, 8);
    ctx.fillRect(w / 2, -19, 10, 8);
  }
  if (kind === 'oil') {
    ctx.fillStyle = '#2e2a3a';
    ctx.beginPath();
    ctx.ellipse(0, -6, w / 2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(180, 140, 255, 0.5)';
    ctx.beginPath();
    ctx.ellipse(-w / 5, -8, 18, 4, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (kind === 'knife') {
    const spin = Math.sin(timeS * 9 + x * 0.02) * 0.5;
    ctx.rotate(spin);
    ctx.fillStyle = '#dfe3e8';
    ctx.beginPath();
    ctx.moveTo(-w / 2, -4);
    ctx.lineTo(w / 2 - 14, -10);
    ctx.lineTo(w / 2, 0);
    ctx.lineTo(w / 2 - 14, 10);
    ctx.lineTo(-w / 2, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a2e18';
    ctx.fillRect(-w / 2 - 12, -5, 14, 10);
  }
  if (kind === 'plate') {
    const wobble = Math.sin(timeS * 7 + x * 0.03) * 0.25;
    ctx.rotate(wobble);
    ctx.fillStyle = '#f2ede2';
    ctx.beginPath();
    ctx.ellipse(0, 0, w / 2, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b3402e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, w / 2 - 8, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (kind === 'steam') {
    ctx.fillStyle = '#3a3f46';
    ctx.fillRect(-w / 2, -34, w, 34);
    ctx.fillStyle = '#22252a';
    ctx.fillRect(-w / 2 + 6, -40, w - 12, 8);
    const puff = (Math.sin(timeS * 3 + x) + 1) / 2;
    ctx.fillStyle = 'rgba(255, 255, 255,' + (0.35 + puff * 0.3).toFixed(2) + ')';
    for (let cloud = 0; cloud < 3; cloud += 1) {
      const cy = -52 - cloud * 34 - puff * 10;
      ctx.beginPath();
      ctx.ellipse((cloud - 1) * 12, cy, 16 + cloud * 4, 12 + cloud * 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawCover(ctx, kind, x, feetY, w, h) {
  ctx.save();
  ctx.translate(x, feetY);
  if (kind === 'hay') {
    ctx.fillStyle = '#d8a24a';
    ctx.beginPath();
    ctx.ellipse(0, -h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a8763e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -h / 2, w / 2 - 10, h / 2 - 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-w / 3, -h + 10);
    ctx.lineTo(-w / 4, -14);
    ctx.moveTo(w / 4, -h + 8);
    ctx.lineTo(w / 3, -16);
    ctx.stroke();
  }
  if (kind === 'crate') {
    ctx.fillStyle = '#a8763e';
    ctx.fillRect(-w / 2, -h, w, h);
    ctx.strokeStyle = '#6e4520';
    ctx.lineWidth = 4;
    ctx.strokeRect(-w / 2, -h, w, h);
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h);
    ctx.lineTo(w / 2, 0);
    ctx.moveTo(w / 2, -h);
    ctx.lineTo(-w / 2, 0);
    ctx.stroke();
  }
  if (kind === 'table') {
    ctx.fillStyle = '#7d4a22';
    ctx.fillRect(-w / 2, -h, w, 12);
    ctx.fillRect(-w / 2 + 8, -h + 12, 10, h - 12);
    ctx.fillRect(w / 2 - 18, -h + 12, 10, h - 12);
    ctx.fillStyle = '#f2ede2';
    ctx.fillRect(-w / 2 + 14, -h - 10, w - 28, 12);
    ctx.fillStyle = '#b3402e';
    ctx.fillRect(-w / 2 + 14, -h - 10, 18, 12);
  }
  ctx.restore();
}

export function drawFreedomFence(ctx, x, timeS) {
  ctx.save();
  ctx.translate(x, GROUND_TOP);
  ctx.fillStyle = '#f2ede2';
  for (let picket = 0; picket < 9; picket += 1) {
    const px = -90 + picket * 22;
    ctx.fillRect(px, -260, 14, 260);
    ctx.beginPath();
    ctx.moveTo(px, -260);
    ctx.lineTo(px + 7, -276);
    ctx.lineTo(px + 14, -260);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(-96, -200, 200, 8);
  ctx.fillRect(-96, -120, 200, 8);
  const wave = Math.sin(timeS * 3) * 6;
  ctx.fillStyle = '#b3402e';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM!', 0, -296 + wave);
  ctx.fillStyle = '#2e7d32';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('900 m — you made it', 0, 24);
  ctx.textAlign = 'left';
  ctx.restore();
}
