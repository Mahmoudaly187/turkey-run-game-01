// Small procedural sounds, made with the Web Audio API: no audio files, nothing to load.
export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  open() {
    if (this.ctx) return;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    this.ctx = new Ctor();
  }

  tone(freq, duration, type = 'sine', gain = 0.06, slide = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + duration);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration);
  }

  jump() {
    this.tone(320, 0.18, 'triangle', 0.05, 240);
  }

  corn() {
    this.tone(880, 0.09, 'square', 0.03, 260);
  }

  hit() {
    this.tone(180, 0.28, 'sawtooth', 0.06, -90);
  }

  caught() {
    this.tone(220, 0.5, 'sawtooth', 0.07, -160);
  }

  escaped() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.05), i * 110));
  }

  toggle() {
    this.muted = !this.muted;
    return this.muted;
  }
}
