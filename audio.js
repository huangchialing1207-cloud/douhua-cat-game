// Retro 8-bit Color Tamagotchi Sound Engine (Pure Web Audio API, no external files needed)
class RetroSound {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensure() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, dur = 0.08, type = 'square', vol = 0.08, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  click() {
    this.tone(720, 0.045, 'square', 0.06);
  }

  confirm() {
    this.tone(587, 0.06, 'square', 0.07, 0);
    this.tone(880, 0.09, 'square', 0.07, 0.05);
  }

  cancel() {
    this.tone(440, 0.06, 'triangle', 0.07, 0);
    this.tone(330, 0.08, 'triangle', 0.07, 0.05);
  }

  eat() {
    this.tone(420, 0.06, 'square', 0.06, 0);
    this.tone(520, 0.06, 'square', 0.06, 0.09);
    this.tone(660, 0.08, 'square', 0.07, 0.18);
  }

  purr() {
    // Cozy warm cat purr vibe!
    this.tone(130, 0.12, 'triangle', 0.1, 0);
    this.tone(155, 0.12, 'triangle', 0.09, 0.11);
    this.tone(130, 0.14, 'triangle', 0.1, 0.22);
    this.tone(660, 0.07, 'sine', 0.06, 0.26);
  }

  brush(isWoodMassage = false) {
    if (isWoodMassage) {
      // Special bliss melody for the 5-prong wooden massage comb!
      this.tone(145, 0.12, 'triangle', 0.11, 0);
      this.tone(523, 0.08, 'sine', 0.07, 0.08);
      this.tone(659, 0.08, 'sine', 0.07, 0.17);
      this.tone(784, 0.1, 'sine', 0.08, 0.26);
      this.tone(1046, 0.16, 'sine', 0.08, 0.36);
    } else {
      this.tone(360, 0.07, 'triangle', 0.07, 0);
      this.tone(480, 0.07, 'triangle', 0.07, 0.1);
      this.tone(600, 0.09, 'triangle', 0.07, 0.2);
    }
  }

  clean() {
    this.tone(659, 0.06, 'square', 0.06, 0);
    this.tone(784, 0.06, 'square', 0.06, 0.07);
    this.tone(1046, 0.12, 'square', 0.07, 0.14);
  }

  coin() {
    this.tone(987, 0.06, 'square', 0.07, 0);
    this.tone(1318, 0.14, 'square', 0.07, 0.06);
  }

  miss() {
    this.tone(240, 0.12, 'sawtooth', 0.06, 0);
    this.tone(175, 0.18, 'sawtooth', 0.06, 0.1);
  }

  levelUp() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    const times = [0, 0.09, 0.18, 0.27, 0.4, 0.5];
    notes.forEach((n, i) => this.tone(n, 0.12, 'square', 0.08, times[i]));
  }

  throwBall() {
    this.tone(330, 0.05, 'triangle', 0.07, 0);
    this.tone(520, 0.06, 'triangle', 0.07, 0.04);
    this.tone(740, 0.08, 'triangle', 0.06, 0.09);
  }

  meow() {
    // Adorable rising-then-falling cat meow chirp!
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.28);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }
}

window.SFX = new RetroSound();
