// main.js — Gobble & Run's entry point: owns the canvas, the run state and
// the frame loop, and routes input between the title, the run, the pause and
// the two endings. Butterball the turkey must cover 1,000 metres from the
// coop to the Freedom Forest gate before Farmer Bramble's net — helped by
// ovens, flying carving knives, hay bales and fences — ends the escape.

import { sound } from './audio.js';
import { Input } from './input.js';
import { drawScene } from './render.js';
import { shotScene } from './shots.js';
import { freshRun, tryJump, updateRun } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new Input(canvas);

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed') ?? '7');
const frozen = shotScene(shotName ?? '', Number.isInteger(seedParam) ? seedParam : 7);

let state = frozen ?? freshRun(7);
let lastStamp = performance.now();
let runSeed = 7;

function startRun() {
  runSeed += 1;
  state = freshRun(runSeed * 131 + 17);
  state.mode = 'playing';
  sound.unlock();
  sound.gobble();
  sound.startMusic();
}

function playEvents() {
  for (const event of state.events) {
    if (event === 'jump') sound.jump();
    else if (event === 'flap') sound.flap();
    else if (event === 'corn') sound.corn();
    else if (event === 'nearMiss') sound.nearMiss();
    else if (event === 'gobble') sound.gobble();
    else if (event === 'stumble') sound.stumble();
    else if (event === 'caught') {
      sound.stopMusic();
      sound.caught();
    } else if (event === 'escaped') {
      sound.stopMusic();
      sound.escaped();
    }
  }
  state.events = [];
}

function frame(now) {
  const dt = Math.min(0.033, (now - lastStamp) / 1000);
  lastStamp = now;
  if (!frozen) {
    if (state.mode === 'title') {
      state.time += dt;
      if (input.jumpPressed) startRun();
    } else if (state.mode === 'playing') {
      if (input.pausePressed) state.mode = 'paused';
      else {
        if (input.jumpPressed) tryJump(state);
        updateRun(state, dt, input);
        playEvents();
      }
    } else if (state.mode === 'paused') {
      if (input.pausePressed) state.mode = 'playing';
    } else if (state.mode === 'caught' || state.mode === 'escaped') {
      state.time += dt;
      if (input.restartPressed) startRun();
    }
    if (input.mutePressed) sound.toggleMute();
  }
  drawScene(ctx, state);
  input.endFrame();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
