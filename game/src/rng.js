// Gobble Dash — a tiny deterministic random source: mulberry32, one stream per
// world, so the same seed always deals the same farm, the same kitchen, the
// same chase. Nothing here reads Math.random or the clock.
export function makeGobbleRng(seed) {
  let gobbleState = seed >>> 0;
  const next = () => {
    gobbleState = (gobbleState + 0x6d2b79f5) >>> 0;
    let tumble = gobbleState;
    tumble = Math.imul(tumble ^ (tumble >>> 15), tumble | 1);
    tumble ^= tumble + Math.imul(tumble ^ (tumble >>> 7), tumble | 61);
    const fraction = ((tumble ^ (tumble >>> 14)) >>> 0) / 4294967296;
    return fraction;
  };
  const range = (low, high) => {
    const span = high - low;
    const picked = low + next() * span;
    return picked;
  };
  const int = (low, high) => {
    const rolled = Math.floor(range(low, high + 1));
    return rolled;
  };
  const pick = (gobbleList) => {
    const slot = Math.floor(next() * gobbleList.length);
    const chosen = gobbleList[slot];
    return chosen;
  };
  const chance = (probability) => {
    const rolled = next() < probability;
    return rolled;
  };
  const lane = () => {
    const rolled = int(0, 2);
    return rolled;
  };
  const otherLane = (avoidLane) => {
    const options = [0, 1, 2].filter((candidate) => candidate !== avoidLane);
    const chosen = pick(options);
    return chosen;
  };
  const twoLanes = () => {
    const first = lane();
    const second = otherLane(first);
    const pair = first < second ? [first, second] : [second, first];
    return pair;
  };
  const shuffleGobble = (gobbleList) => {
    const deck = gobbleList.slice();
    for (let index = deck.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(next() * (index + 1));
      const held = deck[index];
      deck[index] = deck[swap];
      deck[swap] = held;
    }
    return deck;
  };
  const gaussianish = () => {
    const summed = (next() + next() + next()) / 3;
    return summed;
  };
  return { next, range, int, pick, chance, lane, otherLane, twoLanes, shuffleGobble, gaussianish };
}

// A fixed catalogue of spawn patterns, each one naming the lanes it uses, so a
// pattern can be checked for a free lane before it is dealt.
export function patternHasFreeLane(pattern) {
  const used = new Set(pattern.lanes);
  for (let lane = 0; lane < 3; lane += 1) {
    if (used.has(lane) === false) return true;
  }
  return false;
}
