// Temperature gauge UI, stage overlays, and score summary screens
(function (global) {
  'use strict';

  const AmberBellows = (global.AmberBellows = global.AmberBellows || {});
  const SAVE_KEY = 'amber_bellows_save_v1';

  class UIController {
    constructor(callbacks) {
      this.cb = callbacks;
      this.save = this._loadSave();
      this.returnScreenFromControls = 'menu';

      this.els = {
        hud: document.getElementById('hud'),
        menuScreen: document.getElementById('menuScreen'),
        levelSelectScreen: document.getElementById('levelSelectScreen'),
        controlsScreen: document.getElementById('controlsScreen'),
        pauseScreen: document.getElementById('pauseScreen'),
        victoryScreen: document.getElementById('victoryScreen'),
        gameOverScreen: document.getElementById('gameOverScreen'),

        menuTotalScore: document.getElementById('menuTotalScore'),
        menuClearedCount: document.getElementById('menuClearedCount'),
        levelCardsGrid: document.getElementById('levelCardsGrid'),

        hudLevelName: document.getElementById('hudLevelName'),
        hudDistanceText: document.getElementById('hudDistanceText'),
        hudDistanceFill: document.getElementById('hudDistanceFill'),
        hudDistanceMarker: document.getElementById('hudDistanceMarker'),
        hudScore: document.getElementById('hudScore'),
        hudAmberCount: document.getElementById('hudAmberCount'),
        hudSpeed: document.getElementById('hudSpeed'),
        speedNeedle: document.getElementById('speedNeedle'),
        hudBoostBadge: document.getElementById('hudBoostBadge'),
        hudEnergyPct: document.getElementById('hudEnergyPct'),
        hudEnergyFill: document.getElementById('hudEnergyFill'),
        amberTube: document.querySelector('.amber-tube'),
        hudHullPct: document.getElementById('hudHullPct'),
        hudHullFill: document.getElementById('hudHullFill'),
        tutorialBanner: document.getElementById('tutorialBanner'),
        tutorialText: document.getElementById('tutorialText'),

        btnMusic: document.getElementById('btnMusic'),
        btnSfx: document.getElementById('btnSfx'),

        victoryTag: document.getElementById('victoryTag'),
        victoryTitle: document.getElementById('victoryTitle'),
        victorySubtitle: document.getElementById('victorySubtitle'),
        vicDistance: document.getElementById('vicDistance'),
        vicPickups: document.getElementById('vicPickups'),
        vicFuelBonus: document.getElementById('vicFuelBonus'),
        vicTime: document.getElementById('vicTime'),
        vicTotalScore: document.getElementById('vicTotalScore'),
        vicNewRecord: document.getElementById('vicNewRecord'),
        btnNextLevel: document.getElementById('btnNextLevel'),

        gameOverTitle: document.getElementById('gameOverTitle'),
        gameOverReason: document.getElementById('gameOverReason'),
        goDistance: document.getElementById('goDistance'),
        goScore: document.getElementById('goScore')
      };

      this._bindButtons();
      this.refreshMenuStats();
      this.renderLevelCards();
      this.syncAudioButtons();
    }

    _loadSave() {
      try {
        const raw = global.localStorage.getItem(SAVE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            bestScores: { 1: 0, 2: 0, 3: 0, ...(parsed.bestScores || {}) },
            cleared: { 1: false, 2: false, 3: false, ...(parsed.cleared || {}) },
            musicEnabled: parsed.musicEnabled !== undefined ? parsed.musicEnabled : true,
            sfxEnabled: parsed.sfxEnabled !== undefined ? parsed.sfxEnabled : true
          };
        }
      } catch (e) {
        // Ignore storage errors
      }
      return {
        bestScores: { 1: 0, 2: 0, 3: 0 },
        cleared: { 1: false, 2: false, 3: false },
        musicEnabled: true,
        sfxEnabled: true
      };
    }

    _persistSave() {
      try {
        global.localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
      } catch (e) {
        // Ignore storage errors
      }
    }

    _bindButtons() {
      document.getElementById('btnStartGame').addEventListener('click', () => {
        this.cb.onClick();
        const nextUncleared = [1, 2, 3].find((id) => !this.save.cleared[id]) || 1;
        this.cb.onStartLevel(nextUncleared);
      });

      document.getElementById('btnLevelSelect').addEventListener('click', () => {
        this.cb.onClick();
        this.renderLevelCards();
        this.showScreen('levels');
      });

      document.getElementById('btnControls').addEventListener('click', () => {
        this.cb.onClick();
        this.returnScreenFromControls = 'menu';
        this.showScreen('controls');
      });

      document.getElementById('btnLevelBack').addEventListener('click', () => {
        this.cb.onClick();
        this.showScreen('menu');
      });

      document.getElementById('btnControlsBack').addEventListener('click', () => {
        this.cb.onClick();
        this.showScreen(this.returnScreenFromControls);
      });

      document.getElementById('btnControlsPlay').addEventListener('click', () => {
        this.cb.onClick();
        if (this.returnScreenFromControls === 'pause') {
          this.cb.onResume();
        } else {
          this.cb.onStartLevel(1);
        }
      });

      document.getElementById('btnPause').addEventListener('click', () => {
        this.cb.onClick();
        this.cb.onTogglePause();
      });

      document.getElementById('btnRestart').addEventListener('click', () => {
        this.cb.onClick();
        this.cb.onRestart();
      });

      this.els.btnMusic.addEventListener('click', () => {
        this.save.musicEnabled = !this.save.musicEnabled;
        this._persistSave();
        this.cb.onToggleMusic(this.save.musicEnabled);
        this.syncAudioButtons();
      });

      this.els.btnSfx.addEventListener('click', () => {
        this.save.sfxEnabled = !this.save.sfxEnabled;
        this._persistSave();
        this.cb.onToggleSfx(this.save.sfxEnabled);
        this.syncAudioButtons();
      });

      document.getElementById('btnResume').addEventListener('click', () => {
        this.cb.onClick();
        this.cb.onResume();
      });

      document.getElementById('btnPauseRestart').addEventListener('click', () => {
        this.cb.onClick();
        this.cb.onRestart();
      });

      document.getElementById('btnPauseControls').addEventListener('click', () => {
        this.cb.onClick();
        this.returnScreenFromControls = 'pause';
        this.showScreen('controls');
      });

      document.getElementById('btnPauseLevels').addEventListener('click', () => {
        this.cb.onClick();
        this.renderLevelCards();
        this.showScreen('levels');
      });

      document.getElementById('btnPauseMenu').addEventListener('click', () => {
        this.cb.onClick();
        this.cb.onMainMenu();
      });

      document.getElementById('btnNextLevel').addEventListener('click', () => {
        this.cb.onClick();
        this.cb.onNextLevel();
      });

      document.getElementById('btnVictoryReplay').addEventListener('click', () => {
        this.cb.onClick();
        this.cb.onRestart();
      });

      document.getElementById('btnVictoryMenu').addEventListener('click', () => {
        this.cb.onClick();
        this.cb.onMainMenu();
      });

      document.getElementById('btnRetryLevel').addEventListener('click', () => {
        this.cb.onClick();
        this.cb.onRestart();
      });

      document.getElementById('btnGameOverLevels').addEventListener('click', () => {
        this.cb.onClick();
        this.renderLevelCards();
        this.showScreen('levels');
      });

      document.getElementById('btnGameOverMenu').addEventListener('click', () => {
        this.cb.onClick();
        this.cb.onMainMenu();
      });
    }

    syncAudioButtons() {
      this.els.btnMusic.classList.toggle('muted', !this.save.musicEnabled);
      this.els.btnSfx.classList.toggle('muted', !this.save.sfxEnabled);
      this.els.btnSfx.textContent = this.save.sfxEnabled ? '🔊' : '🔇';
    }

    refreshMenuStats() {
      const total = (this.save.bestScores[1] || 0) + (this.save.bestScores[2] || 0) + (this.save.bestScores[3] || 0);
      const cleared = [1, 2, 3].filter((id) => this.save.cleared[id]).length;
      this.els.menuTotalScore.textContent = total.toLocaleString();
      this.els.menuClearedCount.textContent = `${cleared} / 3`;
    }

    renderLevelCards() {
      const grid = this.els.levelCardsGrid;
      grid.innerHTML = '';

      for (const def of AmberBellows.LEVEL_DEFINITIONS) {
        const card = document.createElement('div');
        card.className = 'level-card';

        const isCleared = !!this.save.cleared[def.id];
        const best = this.save.bestScores[def.id] || 0;

        card.innerHTML = `
          <div>
            <div class="level-badge-row">
              <span class="diff-pill ${def.difficultyClass}">${def.difficulty}</span>
              ${isCleared ? '<span class="cleared-stamp">✓ CLEARED</span>' : '<span class="label-tiny">SECTOR ' + def.id + '</span>'}
            </div>
            <h3>${def.id}. ${def.name}</h3>
            <p>${def.description}</p>
            <p class="label-tiny" style="color:#d49b35; margin-bottom:10px;">${def.hazardsSummary}</p>
          </div>
          <div>
            <div class="level-meta">
              <span>Distance: <strong>${def.lengthMeters} m</strong></span>
              <span>Best: <strong class="gold-text">${best.toLocaleString()}</strong></span>
            </div>
            <button class="btn-primary" style="width:100%;" data-level-id="${def.id}">DEPLOY TO SECTOR ${def.id}</button>
          </div>
        `;

        card.querySelector('button').addEventListener('click', () => {
          this.cb.onClick();
          this.cb.onStartLevel(def.id);
        });

        grid.appendChild(card);
      }
    }

    showScreen(name) {
      const overlays = [
        this.els.menuScreen,
        this.els.levelSelectScreen,
        this.els.controlsScreen,
        this.els.pauseScreen,
        this.els.victoryScreen,
        this.els.gameOverScreen
      ];
      overlays.forEach((el) => el.classList.add('hidden'));

      if (name === 'playing') {
        this.els.hud.classList.remove('hidden');
        return;
      }

      if (name === 'menu') {
        this.els.hud.classList.add('hidden');
        this.refreshMenuStats();
        this.els.menuScreen.classList.remove('hidden');
      } else if (name === 'levels') {
        this.els.hud.classList.add('hidden');
        this.els.levelSelectScreen.classList.remove('hidden');
      } else if (name === 'controls') {
        this.els.controlsScreen.classList.remove('hidden');
      } else if (name === 'pause') {
        this.els.hud.classList.remove('hidden');
        this.els.pauseScreen.classList.remove('hidden');
      } else if (name === 'victory') {
        this.els.hud.classList.remove('hidden');
        this.els.victoryScreen.classList.remove('hidden');
      } else if (name === 'gameover') {
        this.els.hud.classList.remove('hidden');
        this.els.gameOverScreen.classList.remove('hidden');
      }
    }

    updateHUD(level, vehicle) {
      this.els.hudLevelName.textContent = level.shortTitle;

      const distM = Math.max(0, Math.min(level.lengthMeters, Math.floor(vehicle.x / AmberBellows.PIXELS_PER_METER)));
      const pct = Math.min(100, Math.max(0, (vehicle.x / level.lengthPx) * 100));
      this.els.hudDistanceText.textContent = `${distM} m / ${level.lengthMeters} m`;
      this.els.hudDistanceFill.style.width = `${pct.toFixed(1)}%`;
      this.els.hudDistanceMarker.style.left = `${pct.toFixed(1)}%`;

      this.els.hudScore.textContent = Math.floor(vehicle.score).toLocaleString();
      this.els.hudAmberCount.textContent = vehicle.amberCollected;

      // Speedometer
      const kmh = Math.round(Math.hypot(vehicle.vx, vehicle.vy) * 0.16);
      this.els.hudSpeed.textContent = kmh;
      const needleAngle = -118 + Math.min(1, kmh / 100) * 236;
      this.els.speedNeedle.setAttribute('transform', `rotate(${needleAngle.toFixed(1)} 60 58)`);

      // Boost Badge
      this.els.hudBoostBadge.classList.remove('active', 'empty');
      if (vehicle.energy <= 0.1) {
        this.els.hudBoostBadge.textContent = 'RESERVES EMPTY';
        this.els.hudBoostBadge.classList.add('empty');
      } else if (vehicle.boosting) {
        this.els.hudBoostBadge.textContent = 'SURGE ACTIVE';
        this.els.hudBoostBadge.classList.add('active');
      } else {
        this.els.hudBoostBadge.textContent = 'SURGE READY';
      }

      // Amber Energy Tube
      const energyPct = Math.max(0, Math.min(100, Math.round(vehicle.energy)));
      this.els.hudEnergyPct.textContent = `${energyPct}%`;
      this.els.hudEnergyFill.style.width = `${vehicle.energy.toFixed(1)}%`;
      this.els.amberTube.classList.toggle('low-fuel', energyPct <= 22);

      // Hull Integrity
      const hullPct = Math.max(0, Math.min(100, Math.round(vehicle.hull)));
      this.els.hudHullPct.textContent = `${hullPct}%`;
      this.els.hudHullFill.style.width = `${hullPct}%`;
      this.els.hudHullFill.classList.remove('warn', 'critical');
      if (hullPct <= 30) this.els.hudHullFill.classList.add('critical');
      else if (hullPct <= 60) this.els.hudHullFill.classList.add('warn');

      // Tutorial Banner
      const tut = level.tutorials.find((t) => distM >= t.minM && distM <= t.maxM);
      if (tut) {
        this.els.tutorialText.textContent = tut.text;
        this.els.tutorialBanner.classList.remove('hidden');
      } else {
        this.els.tutorialBanner.classList.add('hidden');
      }
    }

    showVictory(level, vehicle, elapsedSec) {
      const fuelBonus = Math.round(vehicle.energy * 12);
      const timeBonus = Math.max(0, Math.round((level.lengthMeters * 0.11 - elapsedSec) * 15));
      const totalScore = Math.floor(vehicle.score) + fuelBonus + timeBonus;

      const prevBest = this.save.bestScores[level.id] || 0;
      const isNewRecord = totalScore > prevBest;
      if (isNewRecord) this.save.bestScores[level.id] = totalScore;
      this.save.cleared[level.id] = true;
      this._persistSave();

      const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
      const secs = String(Math.floor(elapsedSec % 60)).padStart(2, '0');

      const isFinal = level.id === 3;
      this.els.victoryTag.textContent = isFinal ? 'ALL 3 SECTORS CONQUERED' : `SECTOR ${level.id} CLEARED`;
      this.els.victoryTitle.textContent = isFinal
        ? 'GRAND EXPEDITION VICTORY!'
        : `${level.name.toUpperCase()} COMPLETE!`;
      this.els.victorySubtitle.textContent = isFinal
        ? 'You mastered the Amber Bellows MK-IV and conquered The Final Furnace!'
        : 'Your boiler reached the station gate with steam to spare.';

      this.els.vicDistance.textContent = `${level.lengthMeters} m`;
      this.els.vicPickups.textContent = `${vehicle.pickupsCount} (${vehicle.amberCollected} Amber)`;
      this.els.vicFuelBonus.textContent = `+${(fuelBonus + timeBonus).toLocaleString()}`;
      this.els.vicTime.textContent = `${mins}:${secs}`;
      this.els.vicTotalScore.textContent = totalScore.toLocaleString();
      this.els.vicNewRecord.classList.toggle('hidden', !isNewRecord);
      this.els.btnNextLevel.classList.toggle('hidden', isFinal);

      this.showScreen('victory');
    }

    showGameOver(level, vehicle, reasonCode) {
      const distM = Math.max(0, Math.floor(vehicle.x / AmberBellows.PIXELS_PER_METER));
      if (reasonCode === 'gameover_fuel') {
        this.els.gameOverTitle.textContent = 'AMBER RESERVES DEPLETED';
        this.els.gameOverReason.textContent =
          'Your boiler cooled to a halt without amber energy. Watch for glowing canisters and coast downhills!';
      } else if (reasonCode === 'gameover_flip') {
        this.els.gameOverTitle.textContent = 'CHASSIS OVERTURNED';
        this.els.gameOverReason.textContent =
          'The Amber Bellows rolled onto its roof. Use W / S or A / D mid-air to level your landing!';
      } else {
        this.els.gameOverTitle.textContent = 'HULL INTEGRITY LOST';
        this.els.gameOverReason.textContent =
          'Heavy mechanical impacts shattered your boiler armor. Time your crossings past moving hazards!';
      }
      this.els.goDistance.textContent = `${distM} m / ${level.lengthMeters} m`;
      this.els.goScore.textContent = Math.floor(vehicle.score).toLocaleString();
      this.showScreen('gameover');
    }
  }

  AmberBellows.UIController = UIController;
})(window);
// End of HUD gauge and modal display controllers