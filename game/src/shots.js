// shots.js — deterministic screenshot scenes for Gobble & Run. Opening the
// game with ?shot=<name>&seed=<n> freezes it on a composed, real state of
// the game (the maker's screenshot route, listed in shots.json): the same
// update and draw code as live play, with the cast placed by hand so each
// required view — title, a run in play, the kitchen stage, an end screen —
// reads at a glance.

import { GROUND_Y } from './config.js';
import { freshRun } from './world.js';

function placeCast(state, metres, obstacleXs, cornTrail) {
  state.metres = metres;
  state.obstacles = obstacleXs.map(([kind, x], i) => ({
    kind,
    x,
    wobble: 1.3 + i,
    passed: false,
  }));
  state.corns = cornTrail.map(([x, y], i) => ({ x, y, taken: false, bob: i * 1.4 }));
}

export function shotScene(name, seed) {
  const state = freshRun(seed);
  state.time = 2.4;
  if (name === 'title') {
    state.mode = 'title';
    return state;
  }
  if (name === 'play') {
    state.mode = 'playing';
    state.score = 640;
    state.cornEaten = 5;
    state.nearMisses = 3;
    state.farmerGap = 62;
    placeCast(state, 214, [['bale', 520], ['oven', 905]], [[455, GROUND_Y - 226], [507, GROUND_Y - 252], [559, GROUND_Y - 226]]);
    state.turkey.y = GROUND_Y - 150; // mid-leap over the hay bale
    state.turkey.grounded = false;
    return state;
  }
  if (name === 'kitchen') {
    state.mode = 'playing';
    state.score = 2380;
    state.cornEaten = 14;
    state.nearMisses = 9;
    state.lives = 2;
    state.farmerGap = 30; // Bramble is close: the knife must be ducked
    placeCast(state, 668, [['knife', 600], ['oven', 950]], [[520, GROUND_Y - 52], [572, GROUND_Y - 52]]);
    state.turkey.ducking = true;
    state.banner = '3 · Kitchen Gauntlet';
    state.bannerTime = 5;
    return state;
  }
  if (name === 'end') {
    state.mode = 'escaped';
    state.score = 4310;
    state.cornEaten = 21;
    state.nearMisses = 13;
    state.lives = 2;
    placeCast(state, 1000, [], []);
    return state;
  }
  return null;
}
