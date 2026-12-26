import Phaser from 'phaser';
import { COLORS, GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig.js';
import { createSteampunkButton } from '../ui/SteampunkUI.js';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PauseScene' });
  }

  init(data) {
    this.levelId = data.levelId ?? 1;
  }

  create() {
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.72);

    const panel = this.add.graphics();
    panel.fillStyle(COLORS.bgPanel, 0.96);
    panel.fillRoundedRect(GAME_WIDTH / 2 - 210, GAME_HEIGHT / 2 - 190, 420, 380, 12);
    panel.lineStyle(3, COLORS.copper, 1);
    panel.strokeRoundedRect(GAME_WIDTH / 2 - 210, GAME_HEIGHT / 2 - 190, 420, 380, 12);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 135, 'GAME PAUSED', {
        fontSize: '32px',
        fontStyle: 'bold',
        color: COLORS.goldHex
      })
      .setOrigin(0.5);

    const resume = () => {
      this.scene.resume('GameScene');
      this.scene.resume('HUDScene');
      this.scene.stop();
    };

    createSteampunkButton(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 - 50, 'RESUME', resume, 260, 48);

    createSteampunkButton(
      this,
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2 + 20,
      'RESTART LEVEL',
      () => {
        this.scene.stop('HUDScene');
        this.scene.stop('GameScene');
        this.scene.start('GameScene', { levelId: this.levelId });
        this.scene.stop();
      },
      260,
      48
    );

    createSteampunkButton(
      this,
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2 + 90,
      'MAIN MENU',
      () => {
        this.scene.stop('HUDScene');
        this.scene.stop('GameScene');
        this.scene.start('MainMenuScene');
        this.scene.stop();
      },
      260,
      48
    );

    this.input.keyboard.once('keydown-ESC', resume);
    this.input.keyboard.once('keydown-SPACE', resume);
  }
}
