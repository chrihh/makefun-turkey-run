// input.js — keyboard and pointer input for Gobble & Run. Keys are tracked
// as held-state plus a pressed-this-frame edge, so the game can tell a fresh
// jump press (jump, or flap if airborne) from a held key. The canvas click
// doubles as jump / start / restart, so the game plays with mouse alone.

const HELD_CODES = new Set([
  'Space',
  'ArrowUp',
  'ArrowDown',
  'KeyW',
  'KeyS',
  'KeyP',
  'KeyR',
  'KeyM',
  'Enter',
]);

export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.pressedEdge = new Set();
    this.pointerPressed = false;
    window.addEventListener('keydown', (event) => {
      if (HELD_CODES.has(event.code)) event.preventDefault();
      if (!event.repeat) this.pressedEdge.add(event.code);
      this.held.add(event.code);
    });
    window.addEventListener('keyup', (event) => {
      this.held.delete(event.code);
    });
    canvas.addEventListener('pointerdown', () => {
      this.pointerPressed = true;
    });
    window.addEventListener('blur', () => {
      this.held.clear();
    });
  }

  get jumpHeld() {
    return this.held.has('Space') || this.held.has('ArrowUp') || this.held.has('KeyW');
  }

  get duckHeld() {
    return this.held.has('ArrowDown') || this.held.has('KeyS');
  }

  wasPressed(...codes) {
    return codes.some((code) => this.pressedEdge.has(code));
  }

  get jumpPressed() {
    return this.wasPressed('Space', 'ArrowUp', 'KeyW', 'Enter') || this.pointerPressed;
  }

  get pausePressed() {
    return this.wasPressed('KeyP');
  }

  get restartPressed() {
    return this.wasPressed('KeyR') || this.jumpPressed;
  }

  get mutePressed() {
    return this.wasPressed('KeyM');
  }

  endFrame() {
    this.pressedEdge.clear();
    this.pointerPressed = false;
  }
}
