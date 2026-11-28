// Gobble Dash — Farmer Hank: a little state machine with four poses. He chases
// with a gap in metres, lunges when he gets close, pants after a lunge, and
// searches lane by lane while the turkey hides crouched behind cover. His
// screen position is a compressed read of the gap, so he stays visible at the
// left edge while far behind and closes in as the gap shrinks.
import {
  TURKEY_X, LANE_Y, LUNGE_GAP_M, LUNGE_CLOSE_M, PANT_RECOVER_M,
  SPOT_GAP_LOSS_M,
} from './config.js';

const SEARCH_LANE_S = 0.9;
const LUNGE_S = 0.5;
const PANT_S = 1.4;
const SPOT_PAUSE_S = 0.4;
const GAP_DISPLAY_M = 16;
const GAP_DISPLAY_PX_PER_M = 16;

export function makeHank(gobbleRng, gobbleAudio) {
  const state = {
    pose: 'chase',
    poseTimer: 0,
    searchLane: 0,
    searchTimer: 0,
    runPhase: 0,
    spottedFlash: 0,
    lungeUsedAtGap: 99,
  };

  const startSearch = () => {
    state.pose = 'search';
    state.searchLane = gobbleRng.int(0, 2);
    state.searchTimer = SEARCH_LANE_S;
    state.poseTimer = 0;
    gobbleAudio.farmerGrunt();
  };

  const startLunge = (world) => {
    state.pose = 'lunge';
    state.poseTimer = LUNGE_S;
    state.lungeUsedAtGap = world.state.gapM;
    world.state.gapM = Math.max(0.4, world.state.gapM - LUNGE_CLOSE_M);
    gobbleAudio.lungeWhoosh();
  };

  const startPant = (world) => {
    state.pose = 'pant';
    state.poseTimer = PANT_S;
    world.state.gapM += PANT_RECOVER_M;
    gobbleAudio.farmerGrunt();
  };

  const step = (dt, world, turkey) => {
    state.runPhase += dt * (world.state.distanceM > 0 ? 11 : 0);
    if (state.spottedFlash > 0) state.spottedFlash -= dt;
    if (state.poseTimer > 0) state.poseTimer -= dt;
    const gapM = world.state.gapM;
    if (state.pose === 'lunge' && state.poseTimer <= 0) {
      startPant(world);
      return;
    }
    if (state.pose === 'pant' && state.poseTimer <= 0) {
      state.pose = 'chase';
      state.lungeUsedAtGap = 99;
      return;
    }
    if (state.pose === 'search') {
      state.searchTimer -= dt;
      if (state.searchTimer <= 0) {
        const found = turkey.hidden === true && turkey.lane === state.searchLane;
        if (found === true) {
          state.pose = 'chase';
          state.spottedFlash = 0.9;
          world.state.gapM = Math.max(0.4, world.state.gapM - SPOT_GAP_LOSS_M);
          gobbleAudio.spottedSting();
          return;
        }
        state.searchLane += 1;
        if (state.searchLane > 2) {
          state.pose = 'chase';
          state.lungeUsedAtGap = 99;
          return;
        }
        state.searchTimer = SEARCH_LANE_S;
      }
      return;
    }
    if (turkey.hidden === true && state.pose === 'chase') {
      startSearch();
      return;
    }
    if (gapM <= LUNGE_GAP_M && gapM > 0.9 && state.lungeUsedAtGap > LUNGE_GAP_M) {
      startLunge(world);
      return;
    }
    if (gapM <= 1.6 && state.pose === 'chase') {
      state.poseTimer = SPOT_PAUSE_S;
    }
  };

  const hankX = (world) => {
    const shownGap = Math.min(world.state.gapM, GAP_DISPLAY_M);
    const gapPx = shownGap * GAP_DISPLAY_PX_PER_M;
    const lungePush = state.pose === 'lunge' ? 46 : 0;
    const searchDrift = state.pose === 'search' ? Math.sin(world.state.timeS * 2.2) * 12 : 0;
    const x = TURKEY_X - 110 - gapPx + lungePush + searchDrift;
    return x;
  };

  const hankFeetY = (turkey) => {
    const y = LANE_Y[turkey.lane] + 6;
    return y;
  };

  const searchLaneShown = () => {
    const shown = state.pose === 'search' ? state.searchLane : null;
    return shown;
  };

  const reset = () => {
    state.pose = 'chase';
    state.poseTimer = 0;
    state.searchLane = 0;
    state.searchTimer = 0;
    state.runPhase = 0;
    state.spottedFlash = 0;
    state.lungeUsedAtGap = 99;
  };

  return { state, step, hankX, hankFeetY, searchLaneShown, reset };
}
