// Main game loop, state machine, and forge progression logic
(function (global) {
  'use strict';

  const AmberBellows = (global.AmberBellows = global.AmberBellows || {});

  class AmberBellowsGame {
    constructor() {
      this.canvas = document.getElementById('gameCanvas');
      this.audio = new AmberBellows.AudioEngine();
      this.renderer = new AmberBellows.Renderer(this.canvas);

      this.state = 'menu'; // menu | playing | paused | victory | gameover
      this.currentLevelId = 1;
      this.level = AmberBellows.createLevel(1);
      this.vehicle = new AmberBellows.Vehicle(this.level);

      this.elapsedSec = 0;
      this.lastTimestamp = 0;
      this.accumulator = 0;
      this.fixedDt = 1 / 60;

      this.keys = new Set();
      this.touchInput = { left: false, right: false, tiltUp: false, tiltDown: false, boost: false };

      this.ui = new AmberBellows.UIController({
        onClick: () => this.audio.playClick(),
        onStartLevel: (id) => this.startLevel(id),
        onTogglePause: () => this.togglePause(),
        onResume: () => this.resume(),
        onRestart: () => this.startLevel(this.currentLevelId),
        onNextLevel: () => {
          if (this.currentLevelId < 3) {
            this.startLevel(this.currentLevelId + 1);
          }
        },
        onMainMenu: () => this.goToMainMenu(),
        onToggleMusic: (enabled) => this.audio.setMusicEnabled(enabled),
        onToggleSfx: (enabled) => this.audio.setSfxEnabled(enabled)
      });

      this.audio.setMusicEnabled(this.ui.save.musicEnabled);
      this.audio.setSfxEnabled(this.ui.save.sfxEnabled);

      this._bindInput();
      this.renderer.resize();
      this.renderer.resetEffects(this.vehicle);
      this.ui.showScreen('menu');

      this._rafId = global.requestAnimationFrame((ts) => this._loop(ts));
    }

    _bindInput() {
      global.addEventListener('keydown', (e) => {
        const code = e.code;
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
          e.preventDefault();
        }
        this.keys.add(code);

        if (code === 'KeyP' || code === 'Escape') {
          if (this.state === 'playing' || this.state === 'paused') {
            this.togglePause();
          }
        } else if (code === 'KeyR') {
          if (this.state === 'playing' || this.state === 'paused' || this.state === 'gameover') {
            this.startLevel(this.currentLevelId);
          }
        } else if (code === 'KeyM') {
          this.ui.save.musicEnabled = !this.ui.save.musicEnabled;
          this.ui._persistSave();
          this.audio.setMusicEnabled(this.ui.save.musicEnabled);
          this.ui.syncAudioButtons();
        }
      });

      global.addEventListener('keyup', (e) => {
        this.keys.delete(e.code);
      });

      global.addEventListener('blur', () => {
        this.keys.clear();
        this._clearTouchInputs();
      });

      // On-screen pedal buttons (mouse + pointer/touch)
      document.querySelectorAll('.pedal-btn').forEach((btn) => {
        const ctrl = btn.getAttribute('data-control');
        const press = (ev) => {
          ev.preventDefault();
          this.touchInput[ctrl] = true;
          btn.classList.add('pressed');
          this.audio.init();
        };
        const release = (ev) => {
          ev.preventDefault();
          this.touchInput[ctrl] = false;
          btn.classList.remove('pressed');
        };
        btn.addEventListener('pointerdown', press);
        btn.addEventListener('pointerup', release);
        btn.addEventListener('pointerleave', release);
        btn.addEventListener('pointercancel', release);
      });
    }

    _clearTouchInputs() {
      for (const k of Object.keys(this.touchInput)) {
        this.touchInput[k] = false;
      }
      document.querySelectorAll('.pedal-btn').forEach((b) => b.classList.remove('pressed'));
    }

    _readInput() {
      return {
        right: this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.touchInput.right,
        left: this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.touchInput.left,
        tiltUp: this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.touchInput.tiltUp,
        tiltDown: this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.touchInput.tiltDown,
        boost:
          this.keys.has('Space') ||
          this.keys.has('ShiftLeft') ||
          this.keys.has('ShiftRight') ||
          this.touchInput.boost
      };
    }

    startLevel(levelId) {
      this.currentLevelId = levelId;
      this.level = AmberBellows.createLevel(levelId);
      this.vehicle = new AmberBellows.Vehicle(this.level);
      this.elapsedSec = 0;
      this.accumulator = 0;
      this.state = 'playing';

      this._clearTouchInputs();
      this.renderer.resize();
      this.renderer.resetEffects(this.vehicle);
      this.ui.showScreen('playing');
      this.ui.updateHUD(this.level, this.vehicle);

      this.audio.init();
      this.audio.startMusic(this.level.theme.musicBpm, this.level.theme.musicRootHz);
      this.audio.playWhistle();
    }

    togglePause() {
      if (this.state === 'playing') {
        this.state = 'paused';
        this.audio.updateEngine(0, false, false, false, false);
        this.ui.showScreen('pause');
      } else if (this.state === 'paused') {
        this.resume();
      }
    }

    resume() {
      if (this.state !== 'paused') return;
      this.state = 'playing';
      this.lastTimestamp = performance.now();
      this.ui.showScreen('playing');
    }

    goToMainMenu() {
      this.state = 'menu';
      this.audio.updateEngine(0, false, false, false, false);
      this.audio.stopMusic();
      this.level = AmberBellows.createLevel(1);
      this.vehicle = new AmberBellows.Vehicle(this.level);
      this.renderer.resetEffects(this.vehicle);
      this.ui.showScreen('menu');
    }

    _handlePhysicsEvents(events) {
      for (const ev of events) {
        if (ev.type === 'pickup') {
          this.audio.playPickup(ev.kind);
          this.renderer.spawnParticles(ev.x, ev.y, 14, {
            minSpeed: 40,
            maxSpeed: 150,
            color: ev.kind === 'amber' ? '#ffb703' : '#f5c542',
            gravity: 80
          });
          this.renderer.spawnPopup(ev.x, ev.y - 16, ev.text, ev.kind === 'amber' ? '#ffe082' : '#f6c953');
        } else if (ev.type === 'land') {
          this.audio.playLand(ev.intensity);
          this.renderer.spawnParticles(this.vehicle.x, this.vehicle.y + 34, 6, {
            angle: -Math.PI / 2,
            spread: 2.2,
            minSpeed: 30,
            maxSpeed: 90,
            color: 'rgba(200, 150, 95, 0.55)',
            gravity: 160
          });
        } else if (ev.type === 'hit') {
          this.audio.playHit();
          this.renderer.triggerShake(9, 0.25);
          this.renderer.spawnParticles(ev.x, ev.y, 16, {
            minSpeed: 60,
            maxSpeed: 210,
            color: '#ff6b00',
            gravity: 240
          });
          this.renderer.spawnPopup(ev.x, ev.y - 36, `-${ev.amount} HULL`, '#f87171');
        } else if (ev.type === 'crate_break') {
          this.audio.playHit();
          this.renderer.triggerShake(5, 0.14);
          this.renderer.spawnParticles(ev.x, ev.y, 18, {
            minSpeed: 70,
            maxSpeed: 220,
            color: '#c87a34',
            gravity: 340
          });
        } else if (ev.type === 'stunt') {
          this.renderer.spawnPopup(ev.x, ev.y, ev.text, '#34d399');
        }
      }
    }

    _loop(timestamp) {
      if (!this.lastTimestamp) this.lastTimestamp = timestamp;
      const frameDt = Math.min(0.05, (timestamp - this.lastTimestamp) / 1000);
      this.lastTimestamp = timestamp;

      if (this.state === 'playing') {
        const input = this._readInput();
        this.accumulator += frameDt;

        while (this.accumulator >= this.fixedDt) {
          this.elapsedSec += this.fixedDt;
          const events = [];
          const outcome = this.vehicle.step(this.fixedDt, input, this.elapsedSec, events);
          this._handlePhysicsEvents(events);
          this.accumulator -= this.fixedDt;

          if (outcome === 'victory') {
            this.state = 'victory';
            this.audio.updateEngine(0, false, false, false, false);
            this.audio.playWhistle();
            this.audio.playVictory();
            this.ui.showVictory(this.level, this.vehicle, this.elapsedSec);
            break;
          } else if (outcome.startsWith('gameover')) {
            this.state = 'gameover';
            this.audio.updateEngine(0, false, false, false, false);
            this.audio.playGameOver();
            this.ui.showGameOver(this.level, this.vehicle, outcome);
            break;
          }
        }

        if (this.state === 'playing') {
          this.audio.updateEngine(
            this.vehicle.vx,
            input.right || input.left,
            this.vehicle.boosting,
            this.vehicle.energy > 0.05,
            true
          );
          this.ui.updateHUD(this.level, this.vehicle);
        }

        this.renderer.updateEffects(frameDt, this.vehicle, this.elapsedSec);
      } else if (this.state === 'menu' || this.state === 'levels') {
        // Gentle animated background panorama behind menu
        this.elapsedSec += frameDt;
        this.renderer.cameraX += 32 * frameDt;
        this.renderer.cameraY = this.level.getHeightAt(this.renderer.cameraX + this.renderer.viewW * 0.4) - this.renderer.viewH * 0.62;
      }

      this.renderer.render(this.level, this.vehicle, this.elapsedSec);
      this._rafId = global.requestAnimationFrame((ts) => this._loop(ts));
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    AmberBellows.game = new AmberBellowsGame();
  });
})(window);
// End of Amber Bellows core state controller