// Gobble Dash — the turkey: lane switching, jumping with squash-and-stretch,
// crouching to hide or duck, dust at its feet and a landing burst.
import {
  LANE_Y, TURKEY_X, JUMP_VELOCITY, GRAVITY, LANE_SWITCH_S, STEP,
} from './config.js';

export function makeGobbleTurkey(gobbleAudio, gobbleWorld) {
  const state = {
    lane: 1,
    feetY: LANE_Y[1],
    targetY: LANE_Y[1],
    airHeight: 0,
    vy: 0,
    airborne: false,
    crouch: false,
    hidden: false,
    runPhase: 0,
    squashX: 1,
    squashY: 1,
    squashTimer: 0,
    dustTimer: 0,
    blinkTimer: 2.4,
    blink: false,
    laneSlide: 0,
  };

  const jump = () => {
    if (state.airborne === true) return false;
    if (state.crouch === true) return false;
    state.airborne = true;
    state.vy = JUMP_VELOCITY;
    state.squashX = 0.82;
    state.squashY = 1.22;
    state.squashTimer = 0.22;
    gobbleAudio.jumpBoing();
    return true;
  };

  const changeLane = (direction) => {
    const next = state.lane + direction;
    if (next < 0 || next > 2) return false;
    if (state.crouch === true) return false;
    state.lane = next;
    state.targetY = LANE_Y[next];
    state.laneSlide = LANE_SWITCH_S;
    return true;
  };

  const setCrouch = (down) => {
    if (down === true && state.airborne === true) return;
    state.crouch = down;
    if (down === true) {
      state.squashX = 1.14;
      state.squashY = 0.86;
      state.squashTimer = 0.18;
    }
  };

  const landBurst = () => {
    state.squashX = 1.22;
    state.squashY = 0.78;
    state.squashTimer = 0.2;
    gobbleWorld.addParticles('dust', TURKEY_X, state.feetY, 10, '#d8c08a');
    gobbleAudio.landThud();
  };

  const step = (dt) => {
    state.runPhase += dt * 11;
    state.blinkTimer -= dt;
    if (state.blinkTimer <= 0) {
      state.blink = state.blink === false;
      state.blinkTimer = state.blink === true ? 0.12 : 2.6;
    }
    if (state.squashTimer > 0) {
      state.squashTimer -= dt;
      if (state.squashTimer <= 0) {
        state.squashX = 1;
        state.squashY = 1;
      }
    }
    if (state.laneSlide > 0) state.laneSlide -= dt;
    const dy = state.targetY - state.feetY;
    const slideSpeed = Math.abs(dy) > 2 ? dy * 14 : 0;
    state.feetY += slideSpeed * dt;
    if (Math.abs(state.targetY - state.feetY) < 1.5) state.feetY = state.targetY;
    if (state.airborne === true) {
      state.vy -= GRAVITY * dt;
      state.airHeight += state.vy * dt;
      if (state.airHeight <= 0) {
        state.airHeight = 0;
        state.airborne = false;
        state.vy = 0;
        landBurst();
      }
    }
    const stretch = state.airborne === true ? 1 + Math.min(0.14, state.vy / 5200) : 1;
    if (state.squashTimer <= 0 && state.crouch === false) {
      state.squashY = stretch;
      state.squashX = 2 - stretch;
      if (state.squashX < 0.88) state.squashX = 0.88;
      if (state.squashX > 1.12) state.squashX = 1.12;
    }
    if (state.airborne === false && state.crouch === false) {
      state.dustTimer -= dt;
      if (state.dustTimer <= 0) {
        state.dustTimer = 0.16;
        gobbleWorld.addParticles('dust', TURKEY_X - 24, state.feetY - 2, 1, '#e8d5a8');
      }
    }
    if (state.crouch === true) {
      state.squashX = 1.14;
      state.squashY = 0.86;
    }
  };

  const drawY = () => {
    const y = state.feetY - state.airHeight;
    return y;
  };

  const reset = () => {
    state.lane = 1;
    state.feetY = LANE_Y[1];
    state.targetY = LANE_Y[1];
    state.airHeight = 0;
    state.vy = 0;
    state.airborne = false;
    state.crouch = false;
    state.hidden = false;
    state.runPhase = 0;
    state.squashX = 1;
    state.squashY = 1;
    state.squashTimer = 0;
    state.dustTimer = 0;
    state.blinkTimer = 2.4;
    state.blink = false;
    state.laneSlide = 0;
  };

  return { state, jump, changeLane, setCrouch, step, drawY, reset };
}

// A fixed-step driver shared by play and the screenshot autopilot: one call
// advances the turkey by exactly STEP seconds, so replays are identical.
export function stepTurkeyFixed(turkey, steps) {
  for (let index = 0; index < steps; index += 1) turkey.step(STEP);
}
