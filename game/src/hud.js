// Gobble Dash — the HUD and the screens: score and combo, the 900 m progress
// bar with 100 m ticks, feathers for lives, zone banners, and the title,
// caught, escaped and pause overlays.
import {
  CANVAS_W, CANVAS_H, FINISH_M, ZONE_NAMES, ZONE_SUBTITLES,
  MAX_FEATHERS, TURKEY_X,
} from './config.js';

function drawFeatherIcon(ctx, x, y, lost, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = lost === true ? 'rgba(242, 237, 226, 0.25)' : '#f2ede2';
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 15, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lost === true ? 'rgba(120, 100, 80, 0.4)' : '#b3402e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, 12);
  ctx.lineTo(4, -12);
  ctx.stroke();
  ctx.restore();
}

function drawPanel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawHud(ctx, world, turkey, hank, timeS) {
  const state = world.state;
  ctx.save();
  drawPanel(ctx, 16, 14, 250, 64, 'rgba(46, 32, 18, 0.72)');
  ctx.fillStyle = '#ffe08a';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE ' + state.score, 30, 42);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '16px Georgia, serif';
  const comboText = state.combo >= 2 ? 'COMBO x' + state.combo + '  (' + state.corn + ' corn)' : state.corn + ' corn';
  ctx.fillText(comboText, 30, 66);
  drawPanel(ctx, 282, 14, 560, 64, 'rgba(46, 32, 18, 0.72)');
  const barX = 300;
  const barY = 34;
  const barW = 524;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.fillRect(barX, barY, barW, 12);
  const progress = Math.min(1, state.distanceM / FINISH_M);
  const fillW = barW * progress;
  const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  grad.addColorStop(0, '#7da05c');
  grad.addColorStop(0.5, '#e8a13a');
  grad.addColorStop(1, '#2e7d32');
  ctx.fillStyle = grad;
  ctx.fillRect(barX, barY, fillW, 12);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  for (let tick = 1; tick < 9; tick += 1) {
    ctx.fillRect(barX + (barW * tick) / 9 - 1, barY - 3, 2, 18);
  }
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('0 m', barX, barY + 30);
  ctx.fillText('450 m · KITCHEN', barX + barW / 2 - 52, barY + 30);
  ctx.fillText('900 m', barX + barW - 44, barY + 30);
  ctx.fillStyle = '#ffe08a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(Math.floor(state.distanceM) + ' m', barX + fillW - 14, barY - 6);
  const flagX = barX + fillW;
  ctx.fillStyle = '#b3402e';
  ctx.beginPath();
  ctx.moveTo(flagX, barY - 14);
  ctx.lineTo(flagX + 16, barY - 9);
  ctx.lineTo(flagX, barY - 4);
  ctx.closePath();
  ctx.fill();
  drawPanel(ctx, 858, 14, 278, 64, 'rgba(46, 32, 18, 0.72)');
  for (let feather = 0; feather < MAX_FEATHERS; feather += 1) {
    drawFeatherIcon(ctx, 884 + feather * 30, 46, feather >= state.feathers, 1);
  }
  ctx.fillStyle = '#fff3c4';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('HANK ' + Math.max(0, state.gapM).toFixed(1) + ' m back', 980, 42);
  const gapW = 120;
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(980, 52, gapW, 8);
  ctx.fillStyle = state.gapM < 4 ? '#c0392b' : '#7da05c';
  ctx.fillRect(980, 52, gapW * Math.min(1, state.gapM / 18), 8);
  if (state.zoneBannerTimer > 0) {
    const alpha = Math.min(1, state.zoneBannerTimer);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(46, 32, 18, 0.8)';
    ctx.fillRect(326, 110, 500, 74);
    ctx.fillStyle = '#ffd65a';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ZONE_NAMES[1], 576, 142);
    ctx.fillStyle = '#fff3c4';
    ctx.font = '17px Georgia, serif';
    ctx.fillText(ZONE_SUBTITLES[1], 576, 168);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }
  if (state.milestoneFlash > 0) {
    ctx.globalAlpha = Math.min(1, state.milestoneFlash);
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Keep running!', 576, 210);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }
  if (hank.state.spottedFlash > 0) {
    ctx.globalAlpha = Math.min(1, hank.state.spottedFlash);
    ctx.fillStyle = '#ff5a3c';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPOTTED!', 576, 250);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }
  if (state.dashTimer > 0) {
    ctx.fillStyle = '#ffd65a';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOLDEN DASH — ' + state.dashTimer.toFixed(1) + 's', 576, 100);
    ctx.textAlign = 'left';
  }
  if (turkey.hidden === true) {
    ctx.fillStyle = 'rgba(255, 243, 196, 0.95)';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN...', TURKEY_X, turkey.feetY - 118);
    ctx.textAlign = 'left';
  }
  if (state.distanceM < 90) {
    ctx.fillStyle = 'rgba(46, 32, 18, 0.66)';
    ctx.fillRect(276, 700, 600, 40);
    ctx.fillStyle = '#fff3c4';
    ctx.font = '16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('↑ ↓ switch lane · SPACE jump · hold C to crouch & hide · P pause', 576, 726);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

export function drawParticles(ctx, world) {
  const state = world.state;
  state.particles.forEach((particle) => {
    const alpha = Math.max(0, particle.life / particle.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = particle.colour;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  ctx.font = 'bold 17px Georgia, serif';
  state.floaters.forEach((floater) => {
    ctx.globalAlpha = Math.max(0, floater.life / floater.maxLife);
    ctx.fillStyle = floater.colour;
    ctx.textAlign = 'center';
    ctx.fillText(floater.text, floater.x, floater.y);
    ctx.textAlign = 'left';
  });
  ctx.globalAlpha = 1;
}

export function drawTitleScreen(ctx, best, timeS) {
  ctx.save();
  ctx.fillStyle = 'rgba(46, 32, 18, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const bounce = Math.sin(timeS * 2.2) * 8;
  ctx.fillStyle = '#ffd65a';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.fillText('GOBBLE DASH', 576, 210 + bounce);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText('The Great Turkey Escape', 576, 258);
  ctx.fillStyle = '#ffe08a';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Farmer Hank wants you for Thanksgiving dinner. Run 900 m to the Freedom Fence.', 576, 310);
  ctx.fillText('Jump the fences and ovens. Duck the carving knives. Hide behind hay — but not for long.', 576, 340);
  drawPanel(ctx, 326, 380, 500, 150, 'rgba(46, 32, 18, 0.78)');
  ctx.fillStyle = '#fff3c4';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('↑ / ↓  switch lane', 576, 414);
  ctx.fillText('SPACE  jump fences, ovens, mud & rolling pins', 576, 444);
  ctx.fillText('Hold C  crouch — duck knives & hide behind cover', 576, 474);
  ctx.fillText('P  pause · M  mute · ENTER  start', 576, 504);
  ctx.fillStyle = '#ffd65a';
  ctx.font = 'bold 26px Georgia, serif';
  const blinkOn = Math.floor(timeS * 1.6) % 2 === 0;
  if (blinkOn === true) ctx.fillText('PRESS ENTER OR CLICK TO RUN', 576, 580);
  if (best > 0) {
    ctx.fillStyle = '#fff3c4';
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Best score so far: ' + best, 576, 624);
  }
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(255, 243, 196, 0.8)';
  ctx.fillText('Farmyard 0–450 m · Kitchen 450–900 m · 3 feathers are your lives · Golden corn = dash', 576, 664);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawEndPanel(ctx, title, titleColour, lines, best) {
  ctx.save();
  ctx.fillStyle = 'rgba(46, 32, 18, 0.6)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawPanel(ctx, 276, 150, 600, 400, 'rgba(46, 32, 18, 0.88)');
  ctx.fillStyle = titleColour;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 576, 240);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '21px Georgia, serif';
  lines.forEach((line, index) => {
    ctx.fillText(line, 576, 292 + index * 34);
  });
  ctx.fillStyle = '#ffd65a';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Best score: ' + best, 576, 470);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('ENTER — run again', 576, 512);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawCaughtScreen(ctx, world, best) {
  const state = world.state;
  const lines = [
    'Farmer Hank caught you at ' + Math.floor(state.distanceM) + ' m.',
    'Score ' + state.score + ' · ' + state.corn + ' corn · best combo x' + state.bestCombo,
    'Thanksgiving dinner is served... unless you run again.',
  ];
  drawEndPanel(ctx, 'CAUGHT!', '#ff6a4a', lines, best);
}

export function drawEscapedScreen(ctx, world, best) {
  const state = world.state;
  const lines = [
    'You cleared the Freedom Fence at 900 m!',
    'Score ' + state.score + ' · ' + state.corn + ' corn · ' + state.golden + ' golden · best combo x' + state.bestCombo,
    'Farmer Hank is still panting somewhere back in the kitchen.',
  ];
  drawEndPanel(ctx, 'ESCAPED!', '#8ae08a', lines, best);
}

export function drawPauseScreen(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(46, 32, 18, 0.6)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 576, 340);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('P or ENTER — keep running · R — restart the run', 576, 392);
  ctx.textAlign = 'left';
  ctx.restore();
}
