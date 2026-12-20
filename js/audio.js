// Web Audio synthesizer for bellows air rush and anvil strike effects
(function (global) {
  'use strict';

  const AmberBellows = (global.AmberBellows = global.AmberBellows || {});

  /**
   * Procedural Web Audio API sound effects & steampunk music synthesizer.
   * Requires zero external audio assets and respects browser autoplay policies.
   */
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.engineGain = null;
      this.engineOsc = null;
      this.engineFilter = null;

      this.musicEnabled = true;
      this.sfxEnabled = true;
      this.musicTimer = null;
      this.musicStep = 0;
      this.currentBpm = 100;
      this.currentRoot = 146.83;
      this.isPlayingMusic = false;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }

      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.24 : 0;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 0.65 : 0;
      this.sfxGain.connect(this.masterGain);

      this._setupEngineLoop();
    }

    _setupEngineLoop() {
      if (!this.ctx || this.engineOsc) return;
      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 46;

      this.engineFilter = this.ctx.createBiquadFilter();
      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.value = 180;

      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;

      this.engineOsc.connect(this.engineFilter);
      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.sfxGain);
      this.engineOsc.start();
    }

    updateEngine(speedPx, throttle, boosting, hasFuel, active) {
      if (!this.ctx || !this.engineGain) return;
      const now = this.ctx.currentTime;
      if (!active || !this.sfxEnabled || !hasFuel) {
        this.engineGain.gain.setTargetAtTime(0, now, 0.08);
        return;
      }

      const speedRatio = Math.min(1, Math.abs(speedPx) / 550);
      const baseFreq = 42 + speedRatio * 58 + (boosting ? 24 : 0);
      const filterFreq = 160 + speedRatio * 340 + (throttle ? 120 : 0) + (boosting ? 220 : 0);
      const targetVol = 0.045 + (throttle ? 0.045 : 0) + (boosting ? 0.05 : 0);

      this.engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.06);
      this.engineFilter.frequency.setTargetAtTime(filterFreq, now, 0.06);
      this.engineGain.gain.setTargetAtTime(targetVol, now, 0.08);
    }

    setMusicEnabled(enabled) {
      this.musicEnabled = enabled;
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(enabled ? 0.24 : 0, this.ctx.currentTime, 0.08);
      }
    }

    setSfxEnabled(enabled) {
      this.sfxEnabled = enabled;
      if (this.sfxGain && this.ctx) {
        this.sfxGain.gain.setTargetAtTime(enabled ? 0.65 : 0, this.ctx.currentTime, 0.05);
      }
    }

    startMusic(bpm, rootHz) {
      this.currentBpm = bpm || 100;
      this.currentRoot = rootHz || 146.83;
      if (this.isPlayingMusic) {
        this.stopMusic();
      }
      this.init();
      if (!this.ctx) return;

      this.isPlayingMusic = true;
      this.musicStep = 0;
      const stepMs = (60 / this.currentBpm / 2) * 1000; // 8th notes

      this.musicTimer = global.setInterval(() => {
        if (!this.isPlayingMusic || !this.musicEnabled || !this.ctx || this.ctx.state !== 'running') {
          return;
        }
        this._playMusicStep(this.musicStep++);
      }, stepMs);
    }

    stopMusic() {
      this.isPlayingMusic = false;
      if (this.musicTimer !== null) {
        global.clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }

    _playMusicStep(step) {
      const now = this.ctx.currentTime;
      const barStep = step % 16;
      const chordIdx = Math.floor(step / 16) % 4;

      // Steampunk minor progression: i - VI - III - VII
      const rootSemis = [0, -4, 3, -2][chordIdx];
      const root = this.currentRoot * Math.pow(2, rootSemis / 12);

      // Clockwork bass pulse on quarters
      if (barStep % 2 === 0) {
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = 'triangle';
        bassOsc.frequency.setValueAtTime(barStep % 4 === 0 ? root : root * 1.5, now);

        bassGain.gain.setValueAtTime(0.001, now);
        bassGain.gain.exponentialRampToValueAtTime(0.28, now + 0.02);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

        bassOsc.connect(bassGain);
        bassGain.connect(this.musicGain);
        bassOsc.start(now);
        bassOsc.stop(now + 0.26);
      }

      // Brass/music-box arpeggio
      const arpPattern = [0, 7, 12, 15, 19, 15, 12, 7];
      const semi = arpPattern[barStep % arpPattern.length];
      const arpFreq = root * 2 * Math.pow(2, semi / 12);
      if (barStep % 2 === 1 || barStep === 0) {
        const osc = this.ctx.createOscillator();
        const filt = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(arpFreq, now);
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(1150, now);

        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.11, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

        osc.connect(filt);
        filt.connect(g);
        g.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 0.22);
      }

      // Subtle mechanical clockwork tick
      if (barStep % 2 === 1) {
        this._noiseBurst(0.025, 3600, 0.05, this.musicGain);
      }
    }

    _noiseBurst(duration, filterFreq, volume, targetNode) {
      if (!this.ctx) return;
      const sampleCount = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
      const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = filterFreq;

      const gain = this.ctx.createGain();
      gain.gain.value = volume;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(targetNode || this.sfxGain);
      src.start();
    }

    playClick() {
      this.init();
      if (!this.ctx || !this.sfxEnabled) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.05);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.06);
    }

    playPickup(kind) {
      this.init();
      if (!this.ctx || !this.sfxEnabled) return;
      const now = this.ctx.currentTime;
      const notes = kind === 'amber' ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880];
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = kind === 'amber' ? 'sine' : 'triangle';
        const t = now + i * 0.045;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.22, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }

    playLand(intensity) {
      if (!this.ctx || !this.sfxEnabled) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
      gain.gain.setValueAtTime(0.24 * Math.max(0.25, intensity), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.17);
    }

    playHit() {
      if (!this.ctx || !this.sfxEnabled) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.26);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.3);
      this._noiseBurst(0.18, 900, 0.26, this.sfxGain);
    }

    playWhistle() {
      this.init();
      if (!this.ctx || !this.sfxEnabled) return;
      const now = this.ctx.currentTime;
      [440, 554.37].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.linearRampToValueAtTime(freq * 1.03, now + 0.18);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.14, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.44);
      });
      this._noiseBurst(0.25, 2200, 0.09, this.sfxGain);
    }

    playVictory() {
      if (!this.ctx || !this.sfxEnabled) return;
      const now = this.ctx.currentTime;
      const chord = [392.0, 493.88, 587.33, 783.99];
      chord.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        const t = now + idx * 0.09;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.22, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.68);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.7);
      });
    }

    playGameOver() {
      if (!this.ctx || !this.sfxEnabled) return;
      const now = this.ctx.currentTime;
      [311.13, 277.18, 220.0, 146.83].forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.value = 600;
        const t = now + idx * 0.14;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.connect(filt);
        filt.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    }
  }

  AmberBellows.AudioEngine = AudioEngine;
})(window);
// End of Web Audio procedural sound effects