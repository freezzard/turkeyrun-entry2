// Gobble Dash — the entry point: canvas setup, input, the game loop, the
// screens, and the ?shot= staging the screenshots are taken from.
import { CANVAS_W, CANVAS_H, TURKEY_X, LANE_Y, STEP, FINISH_M, PX_PER_M, SEED, GROUND_TOP } from './config.js';
import { makeGobbleRng } from './rng.js';
import { makeGobbleAudio } from './audio.js';
import { drawBackdrop, drawTurkey, drawFarmer, drawCorn, drawHazard, drawCover, drawFreedomFence } from './art.js';
import { makeGobbleWorld } from './world.js';
import { makeHank } from './farmer.js';
import { makeGobbleTurkey } from './turkey.js';
import { drawHud, drawParticles, drawTitleScreen, drawCaughtScreen, drawEscapedScreen, drawPauseScreen } from './hud.js';
import { stageGobbleShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const gobbleRng = makeGobbleRng(SEED);
const gobbleAudio = makeGobbleAudio();
const gobbleWorld = makeGobbleWorld(gobbleRng, gobbleAudio);
const hank = makeHank(gobbleRng, gobbleAudio);
const turkey = makeGobbleTurkey(gobbleAudio, gobbleWorld);

let screen = 'title';
let best = 0;
let lastStamp = 0;
let accumulator = 0;
let timeS = 0;
let endAt = 0;
let shotMode = null;
let shotStaged = null;

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
if (shotParam !== null && shotParam !== '') shotMode = shotParam;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_W, window.innerHeight / CANVAS_H);
  canvas.style.width = Math.floor(CANVAS_W * scale) + 'px';
  canvas.style.height = Math.floor(CANVAS_H * scale) + 'px';
}

function startRun() {
  gobbleWorld.reset();
  turkey.reset();
  hank.reset();
  screen = 'play';
  gobbleAudio.unlock();
  gobbleAudio.gobble();
  statusLine.textContent = 'Running! Jump the fences, duck the knives, hide behind hay.';
}

function endRun() {
  const state = gobbleWorld.state;
  if (state.score > best) best = state.score;
  if (state.escaped === true) {
    screen = 'escaped';
    gobbleAudio.escapeJingle();
    statusLine.textContent = 'Escaped! Score ' + state.score + '. Press Enter to run again.';
  }
  if (state.caught === true) {
    screen = 'caught';
    gobbleAudio.caughtSting();
    statusLine.textContent = 'Caught at ' + Math.floor(state.distanceM) + ' metres. Press Enter to run again.';
  }
  endAt = timeS;
}

function togglePause() {
  if (screen === 'play') {
    screen = 'pause';
    statusLine.textContent = 'Paused. Press P to keep running.';
    return;
  }
  if (screen === 'pause') {
    screen = 'play';
    statusLine.textContent = 'Running!';
  }
}

function onKeyDown(event) {
  const key = event.key;
  gobbleAudio.unlock();
  if (key === 'm' || key === 'M') {
    gobbleAudio.toggleMute();
    return;
  }
  if (screen === 'title' && (key === 'Enter' || key === ' ')) {
    event.preventDefault();
    startRun();
    return;
  }
  if ((screen === 'caught' || screen === 'escaped') && key === 'Enter') {
    startRun();
    return;
  }
  if (key === 'p' || key === 'P') {
    togglePause();
    return;
  }
  if (screen === 'pause' && key === 'r') {
    startRun();
    return;
  }
  if (screen !== 'play') return;
  if (key === 'ArrowUp' || key === 'w' || key === 'W') {
    event.preventDefault();
    turkey.changeLane(-1);
    return;
  }
  if (key === 'ArrowDown' || key === 's' || key === 'S') {
    event.preventDefault();
    turkey.changeLane(1);
    return;
  }
  if (key === ' ' || key === 'ArrowRight') {
    event.preventDefault();
    turkey.jump();
    return;
  }
  if (key === 'c' || key === 'C' || key === 'Shift') turkey.setCrouch(true);
}

function onKeyUp(event) {
  const key = event.key;
  if (key === 'c' || key === 'C' || key === 'Shift') turkey.setCrouch(false);
}

function onPointerDown(event) {
  gobbleAudio.unlock();
  if (screen === 'title') {
    startRun();
    return;
  }
  if ((screen === 'caught' || screen === 'escaped') && timeS - endAt > 0.6) {
    startRun();
    return;
  }
  if (screen !== 'play') return;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  if (x < 0.25) {
    turkey.changeLane(-1);
    return;
  }
  if (x > 0.75) {
    turkey.changeLane(1);
    return;
  }
  turkey.jump();
}

function render() {
  const world = gobbleWorld.state;
  const shakeX = world.shake > 0 ? (Math.random() * 2 - 1) * world.shake : 0;
  const shakeY = world.shake > 0 ? (Math.random() * 2 - 1) * world.shake * 0.6 : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);
  drawBackdrop(ctx, world.distanceM, world.scrollPx, timeS);
  const fenceX = TURKEY_X + (FINISH_M - world.distanceM) * PX_PER_M;
  if (fenceX < 1350 && fenceX > -200) drawFreedomFence(ctx, fenceX, timeS);
  world.covers.forEach((cover) => {
    drawCover(ctx, cover.kind, cover.x, LANE_Y[cover.lane], cover.w, cover.h);
  });
  world.corns.forEach((corn) => {
    if (corn.eaten === true) return;
    drawCorn(ctx, corn.x, LANE_Y[corn.lane] - 30, corn.golden, timeS * 3 + corn.x * 0.01);
  });
  world.hazards.forEach((hazard) => {
    const feetY = hazard.kind === 'knife' || hazard.kind === 'plate' ? LANE_Y[hazard.lane] - 62 : LANE_Y[hazard.lane];
    drawHazard(ctx, hazard.kind, hazard.x, feetY, hazard.w, hazard.h, timeS);
  });
  const hankX = hank.hankX(gobbleWorld);
  const hankY = hank.hankFeetY(turkey.state);
  drawFarmer(ctx, hankX, hankY, hank.state.pose, hank.state.runPhase, hank.searchLaneShown());
  const turkeyState = turkey.state;
  const blinkOn = world.invulnTimer > 0 && Math.floor(timeS * 12) % 2 === 0;
  if (blinkOn === false) {
    drawTurkey(ctx, TURKEY_X, turkey.drawY(), {
      squashX: turkeyState.squashX,
      squashY: turkeyState.squashY,
      runPhase: turkeyState.runPhase,
      crouch: turkeyState.crouch,
      hidden: turkeyState.hidden,
      blink: turkeyState.blink,
      dash: gobbleWorld.state.dashTimer > 0,
      airborne: turkeyState.airborne,
    });
  }
  drawParticles(ctx, gobbleWorld);
  if (screen === 'play' || screen === 'pause') drawHud(ctx, gobbleWorld, turkey.state, hank, timeS);
  if (screen === 'title') drawTitleScreen(ctx, best, timeS);
  if (screen === 'caught') drawCaughtScreen(ctx, gobbleWorld, best);
  if (screen === 'escaped') drawEscapedScreen(ctx, gobbleWorld, best);
  if (screen === 'pause') drawPauseScreen(ctx);
  ctx.restore();
}

function frame(stamp) {
  const dt = lastStamp === 0 ? STEP : Math.min(0.05, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  timeS += dt;
  if (shotMode !== null) {
    render();
    requestAnimationFrame(frame);
    return;
  }
  if (screen === 'play') {
    accumulator += dt;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      turkey.step(STEP);
      hank.step(STEP, gobbleWorld, turkey.state);
      gobbleWorld.step(STEP, turkey.state, hank);
      if (gobbleWorld.state.finished === true) {
        endRun();
        break;
      }
    }
    gobbleAudio.musicTick(dt, true);
  }
  render();
  requestAnimationFrame(frame);
}

function boot() {
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  if (shotMode !== null) {
    shotStaged = stageGobbleShot(shotMode, gobbleWorld, turkey, hank);
    screen = shotStaged.screen;
    best = shotStaged.best;
    render();
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

boot();
