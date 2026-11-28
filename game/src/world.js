// world.js — the simulation of Gobble & Run: the turkey's physics, the
// obstacles the farm throws at it, the corn it grabs on the way, and Farmer
// Bramble closing in from behind. Pure state and numbers; render.js draws
// whatever this module leaves behind.

import {
  BASE_SPEED,
  CORN_SCORE,
  FAST_FALL,
  FARMER_HIT_COST,
  FARMER_MAX_GAP,
  FARMER_RECOVERY,
  FARMER_START_GAP,
  FLAP_VELOCITY,
  GOAL_METRES,
  GRAVITY,
  GROUND_Y,
  JUMP_VELOCITY,
  METRE_SCORE,
  NEAR_MISS_SCORE,
  PIXELS_PER_METRE,
  SPEED_PER_METRE,
  START_LIVES,
  TOP_SPEED,
  TURKEY_DUCK_HEIGHT,
  TURKEY_HEIGHT,
  TURKEY_WIDTH,
  TURKEY_X,
  VIEW_WIDTH,
  stageAt,
} from './config.js';
import { makeRng, pickWeighted } from './random.js';

// Obstacle footprints. `duck: true` hazards fly at head height and are
// cleared by ducking; the rest stand on the ground and must be jumped.
export const OBSTACLES = {
  oven: { w: 92, h: 104, duck: false, label: 'oven' },
  knife: { w: 104, h: 30, duck: true, label: 'carving knife' },
  bale: { w: 84, h: 62, duck: false, label: 'hay bale' },
  fence: { w: 110, h: 74, duck: false, label: 'fence' },
};

export function freshRun(seed) {
  return {
    mode: 'title', // title | playing | paused | caught | escaped
    seed,
    rng: makeRng(seed),
    time: 0,
    metres: 0,
    score: 0,
    lives: START_LIVES,
    cornEaten: 0,
    nearMisses: 0,
    speed: BASE_SPEED,
    turkey: {
      y: GROUND_Y, // feet position
      vy: 0,
      grounded: true,
      ducking: false,
      flapped: false,
      stumble: 0, // seconds of invulnerable stumble left
      runPhase: 0,
    },
    farmerGap: FARMER_START_GAP,
    obstacles: [],
    corns: [],
    particles: [],
    spawnIn: 0.7,
    banner: '',
    bannerTime: 0,
    shake: 0,
    lastStageId: 'farmyard',
    events: [], // sound/event names the main loop drains each frame
  };
}

function turkeyBox(state) {
  const ducking = state.turkey.ducking && state.turkey.grounded;
  const height = ducking ? TURKEY_DUCK_HEIGHT : TURKEY_HEIGHT;
  return {
    x: TURKEY_X,
    y: state.turkey.y - height,
    w: TURKEY_WIDTH,
    h: height,
    ducking,
  };
}

function obstacleBox(ob) {
  const spec = OBSTACLES[ob.kind];
  const y = ob.kind === 'knife' ? GROUND_Y - 118 + Math.sin(ob.wobble) * 6 : GROUND_Y - spec.h;
  return { x: ob.x, y, w: spec.w, h: spec.h };
}

function overlaps(a, b, shrink) {
  return (
    a.x + shrink < b.x + b.w &&
    a.x + a.w - shrink > b.x &&
    a.y + shrink < b.y + b.h &&
    a.y + a.h - shrink > b.y
  );
}

function spawnObstacle(state) {
  const stage = stageAt(state.metres);
  const kind = pickWeighted(state.rng, stage.weights);
  state.obstacles.push({ kind, x: VIEW_WIDTH + 80, wobble: state.rng() * 6, passed: false });
  // Sometimes a corn trail arcs over or ducks under the hazard.
  if (state.rng() < 0.62) {
    const high = OBSTACLES[kind].duck || state.rng() < 0.5;
    const baseY = high ? GROUND_Y - 210 : GROUND_Y - 56;
    for (let i = 0; i < 3; i += 1) {
      state.corns.push({
        x: VIEW_WIDTH + 110 + i * 52,
        y: baseY - Math.sin((i / 2) * Math.PI) * (high ? 26 : 8),
        taken: false,
        bob: state.rng() * 6,
      });
    }
  }
  const [lo, hi] = stage.spawnEvery;
  state.spawnIn = lo + state.rng() * (hi - lo);
}

function burst(state, x, y, colour, count) {
  for (let i = 0; i < count; i += 1) {
    state.particles.push({
      x,
      y,
      vx: (state.rng() - 0.5) * 320,
      vy: -state.rng() * 260 - 40,
      life: 0.5 + state.rng() * 0.4,
      colour,
    });
  }
}

export function tryJump(state) {
  const t = state.turkey;
  if (t.grounded) {
    t.vy = JUMP_VELOCITY;
    t.grounded = false;
    t.flapped = false;
    state.events.push('jump');
  } else if (!t.flapped) {
    t.vy = FLAP_VELOCITY;
    t.flapped = true;
    burst(state, TURKEY_X + 30, t.y - 30, '#fff6e0', 6);
    state.events.push('flap');
  }
}

export function updateRun(state, dt, input) {
  if (state.mode !== 'playing') return;
  const t = state.turkey;
  state.time += dt;
  state.speed = Math.min(TOP_SPEED, BASE_SPEED + state.metres * SPEED_PER_METRE);
  // A grounded duck doubles as a slide: a touch faster, at head height only.
  const slideBoost = t.ducking && t.grounded ? 1.07 : 1;
  const distance = state.speed * slideBoost * dt;
  state.metres += distance / PIXELS_PER_METRE;
  state.score += (distance / PIXELS_PER_METRE) * METRE_SCORE;

  const stage = stageAt(state.metres);
  if (stage.id !== state.lastStageId) {
    state.lastStageId = stage.id;
    state.banner = stage.name;
    state.bannerTime = 2.2;
    state.events.push('gobble');
  }
  if (state.bannerTime > 0) state.bannerTime -= dt;

  // Turkey physics: gravity, ducking (fast fall + low profile), stumble timer.
  t.ducking = input.duckHeld;
  const gravity = GRAVITY + (t.ducking && !t.grounded ? FAST_FALL : 0);
  t.vy += gravity * dt;
  t.y += t.vy * dt;
  if (t.y >= GROUND_Y) {
    t.y = GROUND_Y;
    t.vy = 0;
    t.grounded = true;
  }
  t.runPhase += dt * (state.speed / 34);
  if (t.stumble > 0) t.stumble -= dt;

  // Spawning and scrolling.
  state.spawnIn -= dt;
  if (state.spawnIn <= 0) spawnObstacle(state);
  for (const ob of state.obstacles) ob.x -= distance;
  for (const corn of state.corns) corn.x -= distance;
  state.obstacles = state.obstacles.filter((ob) => ob.x > -180);
  state.corns = state.corns.filter((c) => c.x > -60 && !c.taken);

  // Farmer: clean running opens the gap; it never fully closes on its own.
  state.farmerGap = Math.min(FARMER_MAX_GAP, state.farmerGap + FARMER_RECOVERY * dt);

  const box = turkeyBox(state);
  for (const ob of state.obstacles) {
    const obBox = obstacleBox(ob);
    if (!ob.passed && ob.x + obBox.w < TURKEY_X) {
      ob.passed = true;
      if (t.stumble <= 0) {
        state.score += NEAR_MISS_SCORE;
        state.nearMisses += 1;
        state.events.push('nearMiss');
      }
    }
    if (t.stumble <= 0 && overlaps(box, obBox, 12)) {
      state.lives -= 1;
      state.farmerGap = Math.max(0, state.farmerGap - FARMER_HIT_COST);
      t.stumble = 1.4;
      state.shake = 0.35;
      burst(state, TURKEY_X + 50, t.y - 50, '#e8e3d8', 14);
      state.events.push('stumble');
      if (state.lives <= 0 || state.farmerGap <= 0) {
        state.mode = 'caught';
        state.events.push('caught');
        return;
      }
    }
  }

  for (const corn of state.corns) {
    const cornBox = { x: corn.x - 16, y: corn.y - 16, w: 32, h: 32 };
    if (overlaps(box, cornBox, 4)) {
      corn.taken = true;
      state.cornEaten += 1;
      state.score += CORN_SCORE;
      burst(state, corn.x, corn.y, '#ffd23e', 8);
      state.events.push('corn');
    }
  }

  for (const p of state.particles) {
    p.x += p.vx * dt - distance * 0.4;
    p.y += p.vy * dt;
    p.vy += 900 * dt;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  if (state.shake > 0) state.shake -= dt;

  if (state.metres >= GOAL_METRES) {
    state.mode = 'escaped';
    state.score += 500;
    state.events.push('escaped');
  }
}

export function finalScore(state) {
  return Math.floor(state.score);
}
