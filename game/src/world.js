// Gobble Dash — the running world: distance, speed ramp, spawn patterns that
// always leave a free lane, corn and cover, collisions, particles and the
// Farmer Hank gap that decides caught or escaped.
import {
  LANE_Y, TURKEY_X, FINISH_M, ZONE_SPLIT_M, STEP, PX_PER_M, SPAWN_AHEAD_X,
  DESPAWN_X, MAX_FEATHERS, CORN_SCORE, COMBO_BONUS_EVERY, COMBO_BONUS_SCORE,
  COMBO_WINDOW_S, INVULN_S, HIT_GAP_LOSS_M, SPOT_GAP_LOSS_M, START_GAP_M,
  MAX_GAP_M, CATCH_GAP_M, GAP_RECOVER_MPS, HIDE_GAP_DRAIN_MPS, DASH_MULT,
  DASH_SECONDS, SLOWMO_SECONDS, SHAKE_HIT, MILESTONES_M, HAZARD_KINDS,
  COVER_KINDS, speedAt, clampGobble,
} from './config.js';

const FARM_GROUND_KINDS = ['fence', 'mud', 'fork'];
const FARM_FLY_KINDS = ['knife'];
const KITCHEN_GROUND_KINDS = ['oven', 'pin', 'oil', 'mud'];
const KITCHEN_FLY_KINDS = ['knife', 'plate'];

export function makeGobbleWorld(gobbleRng, gobbleAudio) {
  const state = {
    distanceM: 0,
    timeS: 0,
    scrollPx: 0,
    score: 0,
    corn: 0,
    golden: 0,
    combo: 0,
    bestCombo: 0,
    comboTimer: 0,
    feathers: MAX_FEATHERS,
    gapM: START_GAP_M,
    dashTimer: 0,
    slowmoTimer: 0,
    shake: 0,
    invulnTimer: 0,
    zoneBannerTimer: 0,
    zoneAnnounced: false,
    milestoneIdx: 0,
    milestoneFlash: 0,
    finished: false,
    caught: false,
    escaped: false,
    nextSpawnM: 30,
    hazards: [],
    corns: [],
    covers: [],
    particles: [],
    floaters: [],
  };

  const addFloater = (text, x, y, colour) => {
    state.floaters.push({ text, x, y, colour, life: 1.1, maxLife: 1.1 });
  };

  const addParticles = (kind, x, y, count, colour) => {
    for (let index = 0; index < count; index += 1) {
      const angle = gobbleRng.range(0, Math.PI * 2);
      const speed = gobbleRng.range(30, 150);
      state.particles.push({
        x, y,
        vx: Math.cos(angle) * speed - 60,
        vy: Math.sin(angle) * speed - 40,
        life: gobbleRng.range(0.35, 0.8),
        maxLife: 0.8,
        size: gobbleRng.range(2, 6),
        colour, kind,
      });
    }
  };

  const spawnCornLine = (lane, count, golden) => {
    for (let index = 0; index < count; index += 1) {
      state.corns.push({
        lane, x: SPAWN_AHEAD_X + index * 64, golden, eaten: false,
      });
    }
  };

  const spawnHazard = (kind, lane, xOffset) => {
    const spec = HAZARD_KINDS[kind];
    state.hazards.push({
      kind, lane, x: SPAWN_AHEAD_X + xOffset, w: spec.w, h: spec.h, hit: false,
    });
  };

  const spawnCover = (kind, lane, xOffset) => {
    const spec = COVER_KINDS[kind];
    state.covers.push({ kind, lane, x: SPAWN_AHEAD_X + xOffset, w: spec.w, h: spec.h });
  };

  const dealSpawn = () => {
    const zone = state.distanceM < ZONE_SPLIT_M ? 0 : 1;
    const roll = gobbleRng.next();
    const groundKinds = zone === 0 ? FARM_GROUND_KINDS : KITCHEN_GROUND_KINDS;
    const flyKinds = zone === 0 ? FARM_FLY_KINDS : KITCHEN_FLY_KINDS;
    if (roll < 0.16) {
      const lane = gobbleRng.lane();
      spawnCornLine(lane, gobbleRng.int(4, 6), false);
      return;
    }
    if (roll < 0.24) {
      const lane = gobbleRng.lane();
      spawnCornLine(lane, 1, true);
      return;
    }
    if (roll < 0.30) {
      const kind = zone === 0 ? gobbleRng.pick(['hay', 'crate']) : gobbleRng.pick(['table', 'crate']);
      spawnCover(kind, gobbleRng.lane(), 0);
      const lane = gobbleRng.lane();
      spawnCornLine(lane, 3, false);
      return;
    }
    if (roll < 0.52) {
      const kind = gobbleRng.pick(groundKinds);
      spawnHazard(kind, gobbleRng.lane(), 0);
      return;
    }
    if (roll < 0.68) {
      const pair = gobbleRng.twoLanes();
      const kindA = gobbleRng.pick(groundKinds);
      const kindB = gobbleRng.pick(flyKinds);
      spawnHazard(kindA, pair[0], 0);
      spawnHazard(kindB, pair[1], gobbleRng.range(90, 170));
      return;
    }
    if (roll < 0.80) {
      const kind = gobbleRng.pick(flyKinds);
      const firstLane = gobbleRng.lane();
      spawnHazard(kind, firstLane, 0);
      spawnHazard(kind, gobbleRng.otherLane(firstLane), gobbleRng.range(60, 130));
      return;
    }
    if (roll < 0.88 && zone === 1) {
      const pair = gobbleRng.twoLanes();
      spawnHazard('steam', pair[0], 0);
      spawnHazard('steam', pair[1], 60);
      return;
    }
    if (roll < 0.94) {
      const kind = gobbleRng.pick(groundKinds);
      const lane = gobbleRng.lane();
      spawnHazard(kind, lane, 0);
      spawnHazard(kind, lane, gobbleRng.range(250, 330));
      return;
    }
    const lane = gobbleRng.lane();
    spawnHazard(gobbleRng.pick(groundKinds), lane, 0);
    spawnCornLine(gobbleRng.otherLane(lane), 4, false);
  };

  const moveEntities = (dx) => {
    state.hazards.forEach((hazard) => { hazard.x -= dx; });
    state.corns.forEach((corn) => { corn.x -= dx; });
    state.covers.forEach((cover) => { cover.x -= dx; });
    state.hazards = state.hazards.filter((hazard) => hazard.x > DESPAWN_X);
    state.corns = state.corns.filter((corn) => corn.x > DESPAWN_X && corn.eaten === false);
    state.covers = state.covers.filter((cover) => cover.x > DESPAWN_X);
  };

  const updateParticles = (dt) => {
    state.particles.forEach((particle) => {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 260 * dt;
      particle.life -= dt;
    });
    state.particles = state.particles.filter((particle) => particle.life > 0);
    state.floaters.forEach((floater) => {
      floater.y -= 34 * dt;
      floater.life -= dt;
    });
    state.floaters = state.floaters.filter((floater) => floater.life > 0);
  };

  const checkCorn = (turkey) => {
    state.corns.forEach((corn) => {
      if (corn.eaten === true) return;
      const nearX = Math.abs(corn.x - TURKEY_X) < 34;
      const sameLane = corn.lane === turkey.lane;
      const nearY = Math.abs((LANE_Y[corn.lane] - 30) - (turkey.feetY - 34)) < 60;
      if (nearX === false || sameLane === false || nearY === false) return;
      corn.eaten = true;
      state.corn += 1;
      if (corn.golden === true) {
        state.golden += 1;
        state.dashTimer = DASH_SECONDS;
        state.slowmoTimer = SLOWMO_SECONDS;
        state.score += 25;
        addFloater('GOLDEN DASH!', TURKEY_X + 30, turkey.feetY - 110, '#ffd65a');
        addParticles('spark', TURKEY_X, turkey.feetY - 40, 14, '#ffd65a');
        gobbleAudio.goldenDash();
        return;
      }
      state.combo += 1;
      state.comboTimer = COMBO_WINDOW_S;
      if (state.combo > state.bestCombo) state.bestCombo = state.combo;
      const gained = CORN_SCORE + Math.floor(state.combo / 5) * 5;
      state.score += gained;
      addFloater('+' + gained, TURKEY_X + 20, turkey.feetY - 100, '#ffe08a');
      addParticles('spark', corn.x, LANE_Y[corn.lane] - 30, 5, '#ffe08a');
      gobbleAudio.cornBlip(state.combo);
      if (state.combo % COMBO_BONUS_EVERY === 0) {
        state.score += COMBO_BONUS_SCORE;
        addFloater('COMBO x' + state.combo + '  +' + COMBO_BONUS_SCORE, TURKEY_X + 10, turkey.feetY - 140, '#ff9a3c');
      }
    });
  };

  const checkHazards = (turkey) => {
    state.hazards.forEach((hazard) => {
      if (hazard.hit === true) return;
      const nearX = Math.abs(hazard.x - TURKEY_X) < hazard.w / 2 + 24;
      const sameLane = hazard.lane === turkey.lane;
      if (nearX === false || sameLane === false) return;
      const spec = HAZARD_KINDS[hazard.kind];
      const cleared = spec.jump === true ? turkey.airHeight > 26 : turkey.crouch === true;
      const steamSafe = hazard.kind === 'steam' ? false : cleared;
      if (steamSafe === true) return;
      hazard.hit = true;
      if (state.invulnTimer > 0) return;
      state.feathers -= 1;
      state.combo = 0;
      state.gapM -= HIT_GAP_LOSS_M;
      state.shake = SHAKE_HIT;
      state.invulnTimer = INVULN_S;
      addParticles('feather', TURKEY_X, turkey.feetY - 50, 12, '#f2ede2');
      addParticles('burst', TURKEY_X, turkey.feetY - 40, 8, '#c0392b');
      gobbleAudio.hitThud();
      if (state.feathers <= 0) state.caught = true;
    });
  };

  const checkCover = (turkey) => {
    let hidden = false;
    state.covers.forEach((cover) => {
      const nearX = Math.abs(cover.x - TURKEY_X) < cover.w / 2 + 26;
      const sameLane = cover.lane === turkey.lane;
      if (nearX === true && sameLane === true && turkey.crouch === true) hidden = true;
    });
    if (hidden === true && turkey.hidden === false) gobbleAudio.hideRustle();
    turkey.hidden = hidden;
  };

  const step = (dt, turkey, hank) => {
    if (state.finished === true) return;
    state.timeS += dt;
    const dashing = state.dashTimer > 0;
    if (state.dashTimer > 0) state.dashTimer -= dt;
    if (state.slowmoTimer > 0) state.slowmoTimer -= dt;
    if (state.invulnTimer > 0) state.invulnTimer -= dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 26);
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 0;
    }
    if (state.zoneBannerTimer > 0) state.zoneBannerTimer -= dt;
    if (state.milestoneFlash > 0) state.milestoneFlash -= dt;
    const slowmo = state.slowmoTimer > 0 ? 0.55 : 1;
    const worldDt = dt * slowmo;
    const speed = speedAt(state.distanceM) * (dashing === true ? DASH_MULT : 1);
    const dx = speed * PX_PER_M * worldDt;
    state.distanceM += speed * worldDt;
    state.scrollPx += dx;
    moveEntities(dx);
    while (state.nextSpawnM < state.distanceM + 24) {
      dealSpawn();
      state.nextSpawnM += gobbleRng.range(26, 42) - Math.min(10, state.distanceM / 120);
    }
    if (state.distanceM >= ZONE_SPLIT_M && state.zoneAnnounced === false) {
      state.zoneAnnounced = true;
      state.zoneBannerTimer = 2.8;
      gobbleAudio.milestoneDing();
    }
    const milestone = MILESTONES_M[state.milestoneIdx];
    if (milestone !== undefined && state.distanceM >= milestone) {
      state.milestoneIdx += 1;
      state.milestoneFlash = 1.4;
      addFloater(milestone + ' m!', TURKEY_X + 40, 210, '#fff3c4');
      gobbleAudio.milestoneDing();
    }
    if (turkey.hidden === true) {
      state.gapM -= HIDE_GAP_DRAIN_MPS * worldDt;
    }
    if (turkey.hidden === false && hank.state.pose !== 'pant') {
      state.gapM += GAP_RECOVER_MPS * worldDt;
    }
    state.gapM = clampGobble(state.gapM, 0, MAX_GAP_M);
    checkCorn(turkey);
    checkHazards(turkey);
    checkCover(turkey);
    updateParticles(worldDt);
    if (state.distanceM >= FINISH_M) {
      state.finished = true;
      state.escaped = true;
      state.score += 200;
    }
    if (state.gapM <= CATCH_GAP_M || state.caught === true) {
      state.finished = true;
      state.caught = true;
      state.escaped = false;
    }
  };

  const reset = () => {
    state.distanceM = 0;
    state.timeS = 0;
    state.scrollPx = 0;
    state.score = 0;
    state.corn = 0;
    state.golden = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.comboTimer = 0;
    state.feathers = MAX_FEATHERS;
    state.gapM = START_GAP_M;
    state.dashTimer = 0;
    state.slowmoTimer = 0;
    state.shake = 0;
    state.invulnTimer = 0;
    state.zoneBannerTimer = 0;
    state.zoneAnnounced = false;
    state.milestoneIdx = 0;
    state.milestoneFlash = 0;
    state.finished = false;
    state.caught = false;
    state.escaped = false;
    state.nextSpawnM = 30;
    state.hazards = [];
    state.corns = [];
    state.covers = [];
    state.particles = [];
    state.floaters = [];
  };

  return { state, step, reset, addParticles, addFloater };
}
