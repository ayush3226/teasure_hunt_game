// Procedural Web Audio API synthesizer for 2D adventure SFX and atmospheric exploration music.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.soundEnabled = true;
    this.musicEnabled = true;
    this.sfxVolume = 0.75;
    this.musicVolume = 0.35;
    this.musicTimer = null;
    this.musicStep = 0;
    this.musicPlaying = false;
    this.musicWanted = false;
    this._unlockBound = false;
  }

  hasUserActivation() {
    if (typeof navigator === 'undefined' || !navigator.userActivation) return true;
    return navigator.userActivation.hasBeenActive;
  }

  bindGestureUnlock() {
    if (this._unlockBound || typeof window === 'undefined') return;
    this._unlockBound = true;
    const unlock = () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      this._unlockBound = false;
      if (this.musicWanted && !this.musicPlaying) {
        this.startMusic();
      }
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.hasUserActivation()) {
      this.bindGestureUnlock();
      return null;
    }
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  configure({ soundEnabled, musicEnabled, sfxVolume, musicVolume }) {
    if (typeof soundEnabled === 'boolean') this.soundEnabled = soundEnabled;
    if (typeof musicEnabled === 'boolean') this.musicEnabled = musicEnabled;
    if (typeof sfxVolume === 'number') this.sfxVolume = Math.max(0, Math.min(1, sfxVolume));
    if (typeof musicVolume === 'number') this.musicVolume = Math.max(0, Math.min(1, musicVolume));

    if (!this.soundEnabled || !this.musicEnabled) {
      this.stopMusic();
    }
  }

  playTone(freq, duration = 0.2, type = 'sine', gainPeak = 0.2) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const vol = Math.max(0.001, gainPeak * this.sfxVolume);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(540, 0.06, 'triangle', 0.13);
  }

  playPickup() {
    const jitter = 0.94 + Math.random() * 0.12;
    this.playTone(620 * jitter, 0.09, 'sine', 0.2);
    setTimeout(() => this.playTone(930 * jitter, 0.15, 'sine', 0.18), 65);
  }

  playHeal() {
    this.playTone(523.25, 0.12, 'sine', 0.18);
    setTimeout(() => this.playTone(659.25, 0.14, 'sine', 0.18), 70);
    setTimeout(() => this.playTone(783.99, 0.2, 'triangle', 0.16), 140);
  }

  playSwitch() {
    this.playTone(340, 0.08, 'square', 0.12);
    setTimeout(() => this.playTone(510, 0.12, 'triangle', 0.16), 55);
  }

  playPush() {
    this.playTone(135, 0.14, 'triangle', 0.18);
  }

  playDash() {
    this.playTone(280, 0.09, 'sine', 0.14);
  }

  playJump() {
    this.playTone(310, 0.08, 'sine', 0.16);
    setTimeout(() => this.playTone(460, 0.11, 'triangle', 0.14), 45);
  }

  playCollapse() {
    this.playTone(165, 0.15, 'sawtooth', 0.15);
    setTimeout(() => this.playTone(110, 0.2, 'triangle', 0.16), 65);
  }

  playBoulder() {
    this.playTone(95, 0.22, 'triangle', 0.22);
    setTimeout(() => this.playTone(72, 0.26, 'sine', 0.2), 70);
  }

  playAlert() {
    this.playTone(580, 0.08, 'square', 0.13);
    setTimeout(() => this.playTone(740, 0.12, 'square', 0.12), 75);
  }

  playAlarm() {
    this.playTone(440, 0.18, 'sawtooth', 0.16);
    setTimeout(() => this.playTone(330, 0.22, 'sawtooth', 0.15), 160);
  }

  playHurt() {
    this.playTone(145, 0.18, 'sawtooth', 0.22);
    setTimeout(() => this.playTone(95, 0.22, 'sawtooth', 0.2), 70);
  }

  playHint() {
    this.playTone(440, 0.14, 'sine', 0.18);
    setTimeout(() => this.playTone(554.37, 0.22, 'triangle', 0.16), 95);
  }

  playError() {
    this.playTone(190, 0.14, 'sawtooth', 0.14);
    setTimeout(() => this.playTone(150, 0.22, 'sawtooth', 0.14), 100);
  }

  playUnlock() {
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.22, 'triangle', 0.2), i * 75);
    });
  }

  playVictoryFanfare() {
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
    chord.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.45, 'triangle', 0.22), i * 95);
    });
  }

  playSonarPulse() {
    this.playTone(587.33, 0.14, 'sine', 0.15);
    setTimeout(() => this.playTone(880.0, 0.24, 'sine', 0.12), 70);
  }

  playSonarPing(strength = 0.5) {
    const clamped = Math.max(0.1, Math.min(1, strength));
    const freq = 420 + clamped * 560;
    this.playTone(freq, 0.08, clamped >= 0.9 ? 'triangle' : 'sine', 0.09 + clamped * 0.08);
  }

  playDig() {
    this.playTone(125, 0.09, 'triangle', 0.18);
    setTimeout(() => this.playTone(170, 0.1, 'sawtooth', 0.12), 45);
    setTimeout(() => this.playTone(698.46, 0.16, 'sine', 0.18), 115);
    setTimeout(() => this.playTone(987.77, 0.22, 'triangle', 0.18), 185);
  }

  startMusic() {
    this.musicWanted = true;
    if (!this.soundEnabled || !this.musicEnabled || this.musicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.musicPlaying = true;
    const scale = [146.83, 174.61, 196.0, 220.0, 261.63, 293.66, 220.0, 174.61];
    const playStep = () => {
      if (!this.musicPlaying || !this.soundEnabled || !this.musicEnabled) return;
      const note = scale[this.musicStep % scale.length];
      this.musicStep += 1;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(600, now);

      const peak = Math.max(0.001, 0.08 * this.musicVolume);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 1.9);
    };

    playStep();
    this.musicTimer = setInterval(playStep, 1900);
  }

  stopMusic() {
    this.musicWanted = false;
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
