import Phaser from 'phaser';
import { COLORS } from '../config/gameConfig.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create() {
    // Generate reusable particle texture for steam puffs and sparks
    const gfx = this.make.graphics({ x: 0, y: 0, add: false });
    gfx.fillStyle(0xffffff, 1);
    gfx.fillCircle(16, 16, 16);
    gfx.generateTexture('steam_particle', 32, 32);
    gfx.destroy();

    const sparkGfx = this.make.graphics({ x: 0, y: 0, add: false });
    sparkGfx.fillStyle(COLORS.rewindCyan, 1);
    sparkGfx.fillCircle(6, 6, 6);
    sparkGfx.generateTexture('rewind_particle', 12, 12);
    sparkGfx.destroy();

    this.scene.start('MainMenuScene');
  }
}
