import Phaser from 'phaser';
import { COLORS, GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig.js';
import { createSteampunkButton, drawFactoryBackdrop } from '../ui/SteampunkUI.js';

export class LevelCompleteScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelCompleteScene' });
  }

  init(data) {
    this.levelId = data.levelId ?? 1;
    this.elapsed = data.elapsed ?? 0;
  }

  create() {
    drawFactoryBackdrop(this, GAME_WIDTH, GAME_HEIGHT);

    const panel = this.add.graphics();
    panel.fillStyle(COLORS.bgPanel, 0.95);
    panel.fillRoundedRect(GAME_WIDTH / 2 - 260, GAME_HEIGHT / 2 - 190, 520, 380, 12);
    panel.lineStyle(3, COLORS.successGreen, 1);
    panel.strokeRoundedRect(GAME_WIDTH / 2 - 260, GAME_HEIGHT / 2 - 190, 520, 380, 12);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 125, 'LEVEL COMPLETED!', {
        fontSize: '36px',
        fontStyle: 'bold',
        color: COLORS.successGreenHex
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 60, `Output Machine Stabilized in ${this.elapsed.toFixed(1)}s`, {
        fontSize: '18px',
        color: '#f8fafc'
      })
      .setOrigin(0.5);

    if (this.levelId < 2) {
      createSteampunkButton(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 20, 'NEXT LEVEL', () => {
        this.scene.start('GameScene', { levelId: this.levelId + 1 });
      });
    }

    createSteampunkButton(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 90, 'REPLAY LEVEL', () => {
      this.scene.start('GameScene', { levelId: this.levelId });
    });

    createSteampunkButton(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 160, 'MAIN MENU', () => {
      this.scene.start('MainMenuScene');
    });
  }
}

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data) {
    this.levelId = data.levelId ?? 1;
    this.reason = data.reason || 'Critical Overpressure Failure!';
  }

  create() {
    drawFactoryBackdrop(this, GAME_WIDTH, GAME_HEIGHT);

    const panel = this.add.graphics();
    panel.fillStyle(COLORS.bgPanel, 0.95);
    panel.fillRoundedRect(GAME_WIDTH / 2 - 260, GAME_HEIGHT / 2 - 180, 520, 360, 12);
    panel.lineStyle(3, COLORS.dangerRed, 1);
    panel.strokeRoundedRect(GAME_WIDTH / 2 - 260, GAME_HEIGHT / 2 - 180, 520, 360, 12);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 115, 'MACHINE FAILURE', {
        fontSize: '36px',
        fontStyle: 'bold',
        color: COLORS.dangerRedHex
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 55, this.reason, {
        fontSize: '18px',
        color: '#f8fafc'
      })
      .setOrigin(0.5);

    createSteampunkButton(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 25, 'RETRY LEVEL', () => {
      this.scene.start('GameScene', { levelId: this.levelId });
    });

    createSteampunkButton(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 95, 'MAIN MENU', () => {
      this.scene.start('MainMenuScene');
    });
  }
}
