// Gobble Dash — the great turkey escape: every number the game tunes from.
// A lane-runner in canvas: the turkey flees Farmer Hank for 900 metres, farmyard
// first (0-450 m), then the kitchen (450-900 m), to the Freedom Fence.
export const CANVAS_W = 1152;
export const CANVAS_H = 768;
export const GROUND_TOP = 470;
export const GROUND_BOTTOM = 748;
export const TURKEY_X = 330;
export const LANE_Y = [548, 622, 696];
export const LANE_COUNT = 3;
export const FINISH_M = 900;
export const ZONE_SPLIT_M = 450;
export const STEP = 1 / 60;
export const PX_PER_M = 55;
export const BASE_SPEED_MPS = 6.5;
export const SPEED_PER_SEGMENT = 0.45;
export const SEGMENT_M = 150;
export const MAX_SPEED_MPS = 11.5;
export const DASH_MULT = 1.8;
export const DASH_SECONDS = 1.5;
export const SLOWMO_SECONDS = 0.6;
export const START_GAP_M = 15;
export const MAX_GAP_M = 18;
export const CATCH_GAP_M = 0.8;
export const LUNGE_GAP_M = 3.5;
export const GAP_RECOVER_MPS = 0.5;
export const HIDE_GAP_DRAIN_MPS = 0.9;
export const HIT_GAP_LOSS_M = 2.5;
export const SPOT_GAP_LOSS_M = 4;
export const LUNGE_CLOSE_M = 2.5;
export const PANT_RECOVER_M = 2.5;
export const MAX_FEATHERS = 3;
export const CORN_SCORE = 10;
export const COMBO_BONUS_EVERY = 5;
export const COMBO_BONUS_SCORE = 50;
export const COMBO_WINDOW_S = 3;
export const INVULN_S = 1.5;
export const JUMP_VELOCITY = 760;
export const GRAVITY = 2100;
export const LANE_SWITCH_S = 0.14;
export const SHAKE_HIT = 9;
export const SHAKE_LAND = 2;
export const SEED = 20261128;
export const SPAWN_AHEAD_X = 1250;
export const DESPAWN_X = -180;

// The farmyard palette: late-autumn gold, barn red, leaf green.
export const FARM_SKY_TOP = '#f7c873';
export const FARM_SKY_BOT = '#f2a65e';
export const FARM_GROUND = '#b98a4a';
export const FARM_GROUND_DARK = '#9c743d';
export const FARM_HILL = '#c98f3f';
export const FARM_GRASS = '#7da05c';

// The kitchen palette: warm wood, cream tile, copper pots.
export const KITCHEN_SKY_TOP = '#8a5a34';
export const KITCHEN_SKY_BOT = '#5e3a22';
export const KITCHEN_GROUND = '#6e4a2f';
export const KITCHEN_GROUND_DARK = '#54371f';
export const KITCHEN_HILL = '#7d5a38';
export const KITCHEN_GRASS = '#a8763e';

export const TURKEY_BODY = '#8a5a2b';
export const TURKEY_WING = '#6e4520';
export const TURKEY_HEAD = '#c98a4e';
export const TURKEY_BEAK = '#e8a13a';
export const TURKEY_WATTLE = '#c0392b';
export const TURKEY_TAIL = ['#b3402e', '#d8a24a', '#7da05c', '#8a5a2b'];
export const FARMER_SHIRT = '#4a6b8a';
export const FARMER_OVERALLS = '#3a5a78';
export const FARMER_HAT = '#d8c08a';
export const FARMER_SKIN = '#e8b88a';

export const HAZARD_KINDS = {
  fence: { jump: true, w: 46, h: 74, label: 'Fence' },
  oven: { jump: true, w: 78, h: 92, label: 'Oven' },
  mud: { jump: true, w: 96, h: 22, label: 'Mud' },
  fork: { jump: true, w: 40, h: 66, label: 'Pitchfork' },
  pin: { jump: true, w: 74, h: 30, label: 'Rolling pin' },
  oil: { jump: true, w: 104, h: 20, label: 'Oil slick' },
  knife: { jump: false, w: 62, h: 26, label: 'Carving knife' },
  plate: { jump: false, w: 56, h: 34, label: 'Flying plate' },
  steam: { jump: false, w: 70, h: 150, label: 'Boiling pot' },
};

export const COVER_KINDS = {
  hay: { w: 96, h: 84, label: 'Hay bale' },
  crate: { w: 84, h: 78, label: 'Crate' },
  table: { w: 130, h: 74, label: 'Kitchen table' },
};

export const ZONE_NAMES = ['THE FARMYARD', 'THE KITCHEN'];
export const ZONE_SUBTITLES = [
  'Hay bales to hide behind — mind the fences',
  'Ovens, knives and boiling pots — stay low',
];
export const MILESTONES_M = [100, 200, 300, 400, 500, 600, 700, 800];

export function zoneIndexAt(distanceM) {
  const zone = distanceM < ZONE_SPLIT_M ? 0 : 1;
  return zone;
}

export function speedAt(distanceM) {
  const segment = Math.floor(distanceM / SEGMENT_M);
  const speed = BASE_SPEED_MPS + segment * SPEED_PER_SEGMENT;
  const capped = Math.min(speed, MAX_SPEED_MPS);
  return capped;
}

export function lerp(a, b, t) {
  const mixed = a + (b - a) * t;
  return mixed;
}

export function clampGobble(value, low, high) {
  const held = value < low ? low : value;
  const clamped = held > high ? high : held;
  return clamped;
}
