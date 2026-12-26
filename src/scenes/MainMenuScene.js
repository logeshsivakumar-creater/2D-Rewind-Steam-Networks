import Phaser from 'phaser';
import { COLORS, GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig.js';
import { gameState } from '../core/GameState.js';
import { createSteampunkButton, drawFactoryBackdrop } from '../ui/SteampunkUI.js';

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MainMenuScene' });
  }

  create() {
    drawFactoryBackdrop(this, GAME_WIDTH, GAME_HEIGHT);

    // Animated decorative gear
    const gear = this.add.graphics({ x: 180, y: 360 });
    gear.lineStyle(6, COLORS.copper, 0.35);
    gear.strokeCircle(0, 0, 90);
    gear.strokeCircle(0, 0, 45);
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      gear.lineBetween(Math.cos(angle) * 85, Math.sin(angle) * 85, Math.cos(angle) * 108, Math.sin(angle) * 108);
    }
    this.tweens.add({ targets: gear, angle: 360, duration: 18000, repeat: -1 });

    const gearRight = this.add.graphics({ x: GAME_WIDTH - 180, y: 360 });
    gearRight.lineStyle(6, COLORS.bronze, 0.3);
    gearRight.strokeCircle(0, 0, 110);
    gearRight.strokeCircle(0, 0, 55);
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      gearRight.lineBetween(Math.cos(angle) * 105, Math.sin(angle) * 105, Math.cos(angle) * 128, Math.sin(angle) * 128);
    }
    this.tweens.add({ targets: gearRight, angle: -360, duration: 22000, repeat: -1 });

    // Title Banner
    this.add
      .text(GAME_WIDTH / 2, 85, 'G1435', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: COLORS.steamOrangeHex,
        letterSpacing: 6
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 130, 'REWIND STEAM NETWORKS', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '46px',
        fontStyle: 'bold',
        color: '#f8fafc',
        stroke: COLORS.copperHex,
        strokeThickness: 4
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 175, 'Object-Specific Temporal Physics Puzzle', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '16px',
        color: COLORS.steamBlueHex
      })
      .setOrigin(0.5);

    const startY = 250;
    const gap = 64;

    createSteampunkButton(this, GAME_WIDTH / 2, startY, 'PLAY GAME', () => {
      this.scene.start('GameScene', { levelId: gameState.data.unlockedLevel });
    });

    createSteampunkButton(this, GAME_WIDTH / 2, startY + gap, 'LEVEL SELECTION', () => {
      this.scene.start('LevelSelectScene');
    });

    createSteampunkButton(this, GAME_WIDTH / 2, startY + gap * 2, 'HOW TO PLAY', () => {
      this.scene.start('HowToPlayScene');
    });

    createSteampunkButton(this, GAME_WIDTH / 2, startY + gap * 3, 'SETTINGS', () => {
      this.scene.start('SettingsScene');
    });

    const soundBtn = createSteampunkButton(
      this,
      GAME_WIDTH / 2,
      startY + gap * 4,
      `SOUND: ${gameState.data.soundEnabled ? 'ON' : 'OFF'}`,
      () => {
        const enabled = gameState.toggleSound();
        soundBtn.setLabel(`SOUND: ${enabled ? 'ON' : 'OFF'}`);
      }
    );

    createSteampunkButton(this, GAME_WIDTH / 2, startY + gap * 5, 'DEVELOPER CREDITS', () => {
      this.scene.start('CreditsScene');
    });

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 30, 'Press ENTER to Play  |  Click any button to navigate', {
        fontSize: '13px',
        color: '#94a3b8'
      })
      .setOrigin(0.5);

    this.input.keyboard.once('keydown-ENTER', () => {
      this.scene.start('GameScene', { levelId: gameState.data.unlockedLevel });
    });
  }
}
