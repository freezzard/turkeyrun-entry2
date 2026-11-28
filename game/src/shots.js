// Gobble Dash — the screenshot scenes behind ?shot=title|farm|kitchen|escaped.
// Each one plays the real rules forward from a fresh world at a fixed step,
// steered by a simple autopilot, so the frame is what a real game looks like
// and the same seed always gives the same frame.
import {
  STEP, TURKEY_X, FINISH_M, ZONE_SPLIT_M, HAZARD_KINDS,
} from './config.js';

const TITLE_SECONDS = 5;
const FARM_SECONDS = 20;
const KITCHEN_DISTANCE_M = 560;
const KITCHEN_EXTRA_SECONDS = 5;
const END_LIMIT_SECONDS = 600;
const LOOKAHEAD_PX = 340;
const JUMP_AT_PX = 210;
const DUCK_AT_PX = 185;

// The nearest hazard ahead in the turkey's lane, or the named empty result
// when the road is clear.
function nearestAhead(world, lane, maxPx) {
  const noHazard = null;
  let nearest = noHazard;
  world.state.hazards.forEach((hazard) => {
    if (hazard.lane !== lane) return;
    const ahead = hazard.x - TURKEY_X;
    if (ahead < -40 || ahead > maxPx) return;
    if (nearest === noHazard || ahead < nearest.ahead) nearest = { hazard, ahead };
  });
  const nearestResult = nearest;
  return nearestResult;
}

function freeLaneFor(world, avoidLane) {
  for (let lane = 0; lane < 3; lane += 1) {
    if (lane === avoidLane) continue;
    const blocking = nearestAhead(world, lane, LOOKAHEAD_PX);
    if (blocking === null) return lane;
  }
  const noFreeLane = null;
  return noFreeLane;
}

// One autopilot decision per fixed step: jump the jumpable, duck the flyers,
// change lane for steam, and chase the lowest corn when the road is clear.
function autopilot(world, turkey) {
  const ahead = nearestAhead(world, turkey.state.lane, LOOKAHEAD_PX);
  if (ahead !== null) {
    const spec = HAZARD_KINDS[ahead.hazard.kind];
    if (ahead.hazard.kind === 'steam') {
      const escape = freeLaneFor(world, turkey.state.lane);
      if (escape !== null) {
        const direction = escape > turkey.state.lane ? 1 : -1;
        turkey.changeLane(direction);
      }
      turkey.setCrouch(false);
      return;
    }
    if (spec.jump === true) {
      if (ahead.ahead < JUMP_AT_PX && turkey.state.airborne === false) turkey.jump();
      if (ahead.ahead < 70 && turkey.state.airborne === false) {
        const escape = freeLaneFor(world, turkey.state.lane);
        if (escape !== null) turkey.changeLane(escape > turkey.state.lane ? 1 : -1);
      }
      turkey.setCrouch(false);
      return;
    }
    if (ahead.ahead < DUCK_AT_PX) {
      if (turkey.state.airborne === true) {
        const escape = freeLaneFor(world, turkey.state.lane);
        if (escape !== null) turkey.changeLane(escape > turkey.state.lane ? 1 : -1);
        return;
      }
      turkey.setCrouch(true);
      return;
    }
    turkey.setCrouch(false);
    return;
  }
  turkey.setCrouch(false);
  let cornLane = null;
  let cornAhead = 99999;
  let goldenLane = null;
  let goldenAhead = 99999;
  world.state.corns.forEach((corn) => {
    const aheadPx = corn.x - TURKEY_X;
    if (aheadPx > 0 && aheadPx < cornAhead) {
      cornAhead = aheadPx;
      cornLane = corn.lane;
    }
    if (corn.golden === true && aheadPx > 0 && aheadPx < goldenAhead) {
      goldenAhead = aheadPx;
      goldenLane = corn.lane;
    }
  });
  const chaseLane = goldenLane !== null && goldenAhead < 620 ? goldenLane : cornLane;
  const chaseAhead = goldenLane !== null && goldenAhead < 620 ? goldenAhead : cornAhead;
  if (chaseLane !== null && chaseLane !== turkey.state.lane && chaseAhead < 620) {
    const blocking = nearestAhead(world, chaseLane, 260);
    if (blocking === null) turkey.changeLane(chaseLane > turkey.state.lane ? 1 : -1);
  }
}

function playForward(world, turkey, hank, seconds, stopAtDistance) {
  const steps = Math.floor(seconds / STEP);
  for (let index = 0; index < steps; index += 1) {
    if (world.state.finished === true) break;
    if (stopAtDistance !== undefined && world.state.distanceM >= stopAtDistance) break;
    turkey.step(STEP);
    autopilot(world, turkey);
    hank.step(STEP, world, turkey.state);
    world.step(STEP, turkey.state, hank);
  }
}

// Set world + turkey + hank to the named scene and say which screen to draw.
export function stageGobbleShot(name, world, turkey, hank) {
  world.reset();
  turkey.reset();
  hank.reset();
  if (name !== 'farm' && name !== 'kitchen' && name !== 'escaped') {
    playForward(world, turkey, hank, TITLE_SECONDS, undefined);
    return { screen: 'title', best: 0 };
  }
  if (name === 'farm') {
    playForward(world, turkey, hank, FARM_SECONDS, undefined);
    const over = world.state.finished === true;
    const screen = over === true ? 'caught' : 'play';
    return { screen, best: world.state.score };
  }
  if (name === 'kitchen') {
    playForward(world, turkey, hank, END_LIMIT_SECONDS, KITCHEN_DISTANCE_M);
    playForward(world, turkey, hank, KITCHEN_EXTRA_SECONDS, undefined);
    const over = world.state.finished === true;
    const screen = over === true ? 'caught' : 'play';
    return { screen, best: world.state.score };
  }
  playForward(world, turkey, hank, END_LIMIT_SECONDS, FINISH_M);
  const escaped = world.state.escaped === true;
  const screen = escaped === true ? 'escaped' : 'caught';
  return { screen, best: world.state.score };
}
