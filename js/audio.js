// Web Audio API asosidagi sintetizator va dinamik kiber-ritm
class SoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
    this.bgmInterval = null;
    this.step = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.stopMusic();
    }
    return this.enabled;
  }

  startMusic() {
    if (!this.enabled) return;
    this.init();
    this.stopMusic();
    const bassNotes = [110, 110, 146.83, 130.81, 110, 110, 164.81, 146.83];
    this.bgmInterval = setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const freq = bassNotes[this.step % bassNotes.length];
      this.playTone(freq, freq * 0.98, 0.18, 'triangle', 0.045);
      if (this.step % 4 === 0) {
        this.playTone(55, 32, 0.16, 'sine', 0.08);
      }
      this.step++;
    }, 240);
  }

  stopMusic() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }

  playTone(freq, endFreq, duration, type = 'sine', volume = 0.15) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  playLaneSwitch() {
    this.playTone(280, 460, 0.08, 'triangle', 0.11);
  }

  playJump(isDouble = false) {
    if (isDouble) {
      this.playTone(420, 880, 0.22, 'sine', 0.18);
    } else {
      this.playTone(240, 560, 0.17, 'sine', 0.16);
    }
  }

  playSlide() {
    this.playTone(340, 110, 0.2, 'sawtooth', 0.09);
  }

  playCoin(combo = 1) {
    const pitchBoost = Math.min(400, combo * 12);
    this.playTone(820 + pitchBoost, 1280 + pitchBoost, 0.11, 'sine', 0.13);
  }

  playPowerup() {
    this.playTone(440, 880, 0.15, 'triangle', 0.16);
    setTimeout(() => this.playTone(660, 1320, 0.22, 'sine', 0.16), 90);
  }

  playShieldBreak() {
    this.playTone(520, 140, 0.3, 'sawtooth', 0.22);
  }

  playZoneShift() {
    this.playTone(330, 660, 0.35, 'sine', 0.14);
  }

  playCrash() {
    this.stopMusic();
    this.playTone(160, 38, 0.48, 'sawtooth', 0.28);
  }
}
