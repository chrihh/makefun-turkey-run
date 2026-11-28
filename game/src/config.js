// config.js — the numbers Gobble & Run is tuned by, and the four stages of
// the escape. Everything gameplay-related reads its constants from here so
// the tuning lives in one place.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const GROUND_Y = 596; // the dirt line the turkey runs on

export const GOAL_METRES = 1000; // reach the forest gate at 1000 m: escaped
export const START_LIVES = 3;
export const PIXELS_PER_METRE = 9;

export const TURKEY_X = 300; // the turkey's fixed screen position; world scrolls
export const TURKEY_WIDTH = 96;
export const TURKEY_HEIGHT = 84;
export const TURKEY_DUCK_HEIGHT = 52;

export const GRAVITY = 2500; // px per second squared
export const JUMP_VELOCITY = -1080;
export const FLAP_VELOCITY = -760; // the mid-air second hop, weaker than a jump
export const FAST_FALL = 3400; // extra gravity while ducking in the air

export const BASE_SPEED = 330; // px per second at the coop door
export const TOP_SPEED = 690;
export const SPEED_PER_METRE = 0.36;

export const CORN_SCORE = 50;
export const METRE_SCORE = 2; // points banked per metre, paid at the end of a run
export const NEAR_MISS_SCORE = 25;

export const FARMER_MAX_GAP = 100; // 100 = far behind, 0 = he has you
export const FARMER_START_GAP = 78;
export const FARMER_HIT_COST = 34; // a stumble lets him close in
export const FARMER_RECOVERY = 5.2; // gap regained per clean second

// The escape in four acts. Each stage repaints the world, raises the pace and
// changes what the farm throws at the turkey.
export const STAGES = [
  {
    id: 'farmyard',
    name: '1 · Farmyard Dawn',
    from: 0,
    sky: ['#ffd98a', '#f7a54d'],
    hill: '#d97b36',
    ground: '#a35a28',
    dirt: '#8a4820',
    spawnEvery: [0.95, 1.45],
    weights: { oven: 2, knife: 1, bale: 3, fence: 2 },
  },
  {
    id: 'barnyard',
    name: '2 · Barnyard Rush',
    from: 280,
    sky: ['#ffc46b', '#ef8f3c'],
    hill: '#c96a2e',
    ground: '#96501f',
    dirt: '#7c3f16',
    spawnEvery: [0.8, 1.25],
    weights: { oven: 3, knife: 2, bale: 3, fence: 3 },
  },
  {
    id: 'kitchen',
    name: '3 · Kitchen Gauntlet',
    from: 560,
    sky: ['#e88a4e', '#b84a2e'],
    hill: '#8f3a24',
    ground: '#6e3a20',
    dirt: '#5a2d16',
    spawnEvery: [0.68, 1.1],
    weights: { oven: 4, knife: 4, bale: 2, fence: 2 },
  },
  {
    id: 'forest',
    name: '4 · Freedom Forest Run',
    from: 820,
    sky: ['#ffe9a8', '#f2b25c'],
    hill: '#7d9b4a',
    ground: '#5d7a35',
    dirt: '#47602a',
    spawnEvery: [0.78, 1.2],
    weights: { oven: 2, knife: 3, bale: 3, fence: 3 },
  },
];

export function stageAt(metres) {
  let current = STAGES[0];
  for (const stage of STAGES) {
    if (metres >= stage.from) current = stage;
  }
  return current;
}
