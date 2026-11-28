// audio.js — every sound in Gobble & Run is synthesized with WebAudio at
// play time: no audio files, nothing to load, nothing from the network.
// A tiny note sequencer gives the run a plucked banjo-ish loop, and one-shot
// voices cover the gobble, the flap, the corn chime, the stumble and the
// end-of-run stingers.

class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.musicTimer = null;
    this.nextNote = 0;
  }

  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    this.context = new AudioCtor();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopMusic();
    return this.muted;
  }

  tone(freq, start, duration, type, volume, slideTo) {
    if (!this.context || this.muted) return;
    const ctx = this.context;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t0 = ctx.currentTime + start;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  gobble() {
    // A wobbly triple-cluck: the turkey's signature.
    for (let i = 0; i < 3; i += 1) {
      this.tone(620 - i * 70, i * 0.09, 0.09, 'square', 0.08, 340);
    }
  }

  jump() {
    this.tone(300, 0, 0.16, 'sine', 0.12, 660);
  }

  flap() {
    this.tone(520, 0, 0.1, 'triangle', 0.1, 880);
  }

  corn() {
    this.tone(880, 0, 0.09, 'triangle', 0.12);
    this.tone(1320, 0.07, 0.14, 'triangle', 0.12);
  }

  nearMiss() {
    this.tone(1180, 0, 0.07, 'sine', 0.07, 1500);
  }

  stumble() {
    this.tone(220, 0, 0.22, 'sawtooth', 0.14, 90);
    this.tone(140, 0.05, 0.25, 'square', 0.08, 60);
  }

  caught() {
    const notes = [392, 330, 262, 196];
    notes.forEach((n, i) => this.tone(n, i * 0.16, 0.2, 'triangle', 0.14));
    this.gobble();
  }

  escaped() {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((n, i) => this.tone(n, i * 0.11, 0.16, 'triangle', 0.13));
  }

  startMusic() {
    if (!this.context || this.muted || this.musicTimer) return;
    // A rolling folk figure in G, two bars, plucked short.
    const figure = [196, 247, 294, 392, 294, 247, 220, 247, 196, 247, 294, 392, 494, 392, 294, 247];
    this.nextNote = 0;
    this.musicTimer = window.setInterval(() => {
      if (!this.context || this.muted) return;
      const freq = figure[this.nextNote % figure.length];
      this.tone(freq, 0, 0.11, 'triangle', 0.045);
      if (this.nextNote % 4 === 0) this.tone(98, 0, 0.18, 'sine', 0.06);
      this.nextNote += 1;
    }, 138);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const sound = new SoundBank();
