import Phaser from 'phaser';
import { COLORS, GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig.js';
import { gameState } from '../core/GameState.js';
import { createSteampunkButton, drawFactoryBackdrop } from '../ui/SteampunkUI.js';

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelSelectScene' });
  }

  create() {
    drawFactoryBackdrop(this, GAME_WIDTH, GAME_HEIGHT);

    this.add
      .text(GAME_WIDTH / 2, 80, 'LEVEL SELECTION', {
        fontSize: '36px',
        fontStyle: 'bold',
        color: COLORS.goldHex
      })
      .setOrigin(0.5);

    const levels = [
      { id: 1, title: 'Level 1: The First Pressure Circuit', desc: 'Tutorial • 1 Generator • 2 Valves • 1 Output Machine' },
      { id: 2, title: 'Level 2: The Unstable Steam Network', desc: 'Hard • 2 Generators • 4 Valves • Moving Blockers • Regulator' }
    ];

    levels.forEach((lvl, idx) => {
      const y = 240 + idx * 140;
      const unlocked = lvl.id <= gameState.data.unlockedLevel || true; // Both playable, show status
      const completed = gameState.data.completedLevels.includes(lvl.id);
      const best = gameState.data.bestTimes[lvl.id];

      const panel = this.add.graphics();
      panel.fillStyle(COLORS.bgPanel, 0.92);
      panel.fillRoundedRect(GAME_WIDTH / 2 - 360, y - 50, 720, 110, 10);
      panel.lineStyle(2, completed ? COLORS.successGreen : COLORS.copper, 1);
      panel.strokeRoundedRect(GAME_WIDTH / 2 - 360, y - 50, 720, 110, 10);

      this.add.text(GAME_WIDTH / 2 - 330, y - 32, lvl.title, {
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#f8fafc'
      });

      this.add.text(GAME_WIDTH / 2 - 330, y + 4, lvl.desc, {
        fontSize: '14px',
        color: COLORS.steamBlueHex
      });

      const statusText = completed ? `Completed (Best: ${best}s)` : unlocked ? 'Unlocked' : 'Locked';
      this.add.text(GAME_WIDTH / 2 - 330, y + 30, statusText, {
        fontSize: '13px',
        color: completed ? COLORS.successGreenHex : '#94a3b8'
      });

      createSteampunkButton(
        this,
        GAME_WIDTH / 2 + 230,
        y + 5,
        'PLAY',
        () => this.scene.start('GameScene', { levelId: lvl.id }),
        140,
        46
      );
    });

    createSteampunkButton(this, GAME_WIDTH / 2, GAME_HEIGHT - 80, 'BACK TO MENU', () => {
      this.scene.start('MainMenuScene');
    });
  }
}

export class HowToPlayScene extends Phaser.Scene {
  constructor() {
    super({ key: 'HowToPlayScene' });
  }

  create() {
    drawFactoryBackdrop(this, GAME_WIDTH, GAME_HEIGHT);

    this.add
      .text(GAME_WIDTH / 2, 70, 'HOW TO PLAY', {
        fontSize: '36px',
        fontStyle: 'bold',
        color: COLORS.goldHex
      })
      .setOrigin(0.5);

    const instructions = [
      'OBJECTIVE: Stabilize the steam network and reach the required pressure to power the Output Machine.',
      '',
      'INDIVIDUAL OBJECT REWIND (CORE MECHANIC):',
      '  • Select any interactive object (Valve or Moving Blocker) by clicking it or using WASD / Arrow Keys.',
      '  • Hold or press [R] (or click REWIND) to rewind ONLY that selected object\'s recent states.',
      '  • All other valves, generators, and steam physics continue running in real time!',
      '',
      'CONTROLS:',
      '  • Mouse Click: Select object / Toggle Valve',
      '  • WASD / Arrow Keys: Navigate object selection',
      '  • E: Interact / Toggle selected Valve',
      '  • R (Press or Hold): Rewind ONLY the selected object',
      '  • Space / ESC: Pause / Resume',
      '',
      'WARNING: Excessive pressure triggers alarms and causes Critical Machine Failure!'
    ];

    const panel = this.add.graphics();
    panel.fillStyle(COLORS.bgPanel, 0.92);
    panel.fillRoundedRect(120, 120, GAME_WIDTH - 240, 460, 10);
    panel.lineStyle(2, COLORS.copper, 1);
    panel.strokeRoundedRect(120, 120, GAME_WIDTH - 240, 460, 10);

    this.add.text(160, 150, instructions.join('\n'), {
      fontSize: '17px',
      color: '#e2e8f0',
      lineSpacing: 8
    });

    createSteampunkButton(this, GAME_WIDTH / 2, GAME_HEIGHT - 75, 'BACK TO MENU', () => {
      this.scene.start('MainMenuScene');
    });
  }
}

export class SettingsScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SettingsScene' });
  }

  create() {
    drawFactoryBackdrop(this, GAME_WIDTH, GAME_HEIGHT);

    this.add
      .text(GAME_WIDTH / 2, 80, 'SETTINGS', {
        fontSize: '36px',
        fontStyle: 'bold',
        color: COLORS.goldHex
      })
      .setOrigin(0.5);

    const soundBtn = createSteampunkButton(
      this,
      GAME_WIDTH / 2,
      240,
      `SOUND EFFECTS: ${gameState.data.soundEnabled ? 'ON' : 'OFF'}`,
      () => {
        const enabled = gameState.toggleSound();
        soundBtn.setLabel(`SOUND EFFECTS: ${enabled ? 'ON' : 'OFF'}`);
      },
      360,
      54
    );

    const hintBtn = createSteampunkButton(
      this,
      GAME_WIDTH / 2,
      320,
      `TUTORIAL HINTS: ${gameState.data.showTutorialHints ? 'ON' : 'OFF'}`,
      () => {
        gameState.data.showTutorialHints = !gameState.data.showTutorialHints;
        gameState.save();
        hintBtn.setLabel(`TUTORIAL HINTS: ${gameState.data.showTutorialHints ? 'ON' : 'OFF'}`);
      },
      360,
      54
    );

    const resetBtn = createSteampunkButton(
      this,
      GAME_WIDTH / 2,
      400,
      'RESET SAVED PROGRESS',
      () => {
        gameState.resetProgress();
        resetBtn.setLabel('PROGRESS RESET!');
      },
      360,
      54
    );

    createSteampunkButton(this, GAME_WIDTH / 2, GAME_HEIGHT - 90, 'BACK TO MENU', () => {
      this.scene.start('MainMenuScene');
    });
  }
}

export class CreditsScene extends Phaser.Scene {
  constructor() {
    super({ key: 'CreditsScene' });
  }

  create() {
    drawFactoryBackdrop(this, GAME_WIDTH, GAME_HEIGHT);

    this.add
      .text(GAME_WIDTH / 2, 90, 'DEVELOPER CREDITS', {
        fontSize: '36px',
        fontStyle: 'bold',
        color: COLORS.goldHex
      })
      .setOrigin(0.5);

    const panel = this.add.graphics();
    panel.fillStyle(COLORS.bgPanel, 0.92);
    panel.fillRoundedRect(240, 160, GAME_WIDTH - 480, 360, 10);
    panel.lineStyle(2, COLORS.copper, 1);
    panel.strokeRoundedRect(240, 160, GAME_WIDTH - 480, 360, 10);

    this.add
      .text(
        GAME_WIDTH / 2,
        340,
        'G1435: REWIND STEAM NETWORKS\n\n' +
          'Developed by: Logesh Sivakumar\n' +
          'Engine: Phaser 3 + Vite + HTML5\n' +
          'Audio: Procedural Web Audio API Synthesizer\n\n' +
          'Thank you for playing!',
        {
          fontSize: '20px',
          color: '#e2e8f0',
          align: 'center',
          lineSpacing: 12
        }
      )
      .setOrigin(0.5);

    createSteampunkButton(this, GAME_WIDTH / 2, GAME_HEIGHT - 90, 'BACK TO MENU', () => {
      this.scene.start('MainMenuScene');
    });
  }
}
