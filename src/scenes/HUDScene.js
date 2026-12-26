import Phaser from 'phaser';
import { COLORS, GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig.js';
import { EventBus } from '../core/EventBus.js';
import { gameState } from '../core/GameState.js';

export class HUDScene extends Phaser.Scene {
  constructor() {
    super({ key: 'HUDScene' });
  }

  init(data) {
    this.levelData = data.levelData;
  }

  create() {
    // Top HUD bar
    const topBar = this.add.graphics();
    topBar.fillStyle(0x0f172a, 0.92);
    topBar.fillRect(0, 0, GAME_WIDTH, 60);
    topBar.lineStyle(2, COLORS.copper, 0.8);
    topBar.lineBetween(0, 60, GAME_WIDTH, 60);

    this.levelText = this.add.text(20, 12, this.levelData.name, {
      fontSize: '18px',
      fontStyle: 'bold',
      color: COLORS.goldHex
    });

    this.timerText = this.add.text(20, 36, 'Time: 0.0s', {
      fontSize: '13px',
      color: '#cbd5e1'
    });

    this.pressureText = this.add.text(440, 12, 'Pressure: 0 PSI', {
      fontSize: '18px',
      fontStyle: 'bold',
      color: COLORS.steamBlueHex
    });

    this.requiredText = this.add.text(
      440,
      36,
      `Required: ${this.levelData.requiredMin} - ${this.levelData.requiredMax} PSI`,
      { fontSize: '13px', color: '#94a3b8' }
    );

    this.statusText = this.add.text(720, 12, 'Machine: STANDBY', {
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#e2e8f0'
    });

    // Puzzle progress bar
    this.progressBg = this.add.rectangle(795, 43, 150, 10, 0x1e293b).setOrigin(0.5);
    this.progressFill = this.add.rectangle(720, 43, 0, 10, COLORS.successGreen).setOrigin(0, 0.5);

    // Pause & Restart buttons
    this.createHudButton(GAME_WIDTH - 170, 30, 'PAUSE', () => EventBus.emit('hud-pause'), 85);
    this.createHudButton(GAME_WIDTH - 70, 30, 'RESTART', () => EventBus.emit('hud-restart'), 95);

    // Bottom HUD bar (Selection & Rewind controls)
    const botBar = this.add.graphics();
    botBar.fillStyle(0x0f172a, 0.92);
    botBar.fillRect(0, GAME_HEIGHT - 64, GAME_WIDTH, 64);
    botBar.lineStyle(2, COLORS.copper, 0.8);
    botBar.lineBetween(0, GAME_HEIGHT - 64, GAME_WIDTH, GAME_HEIGHT - 64);

    this.selectedText = this.add.text(24, GAME_HEIGHT - 50, 'Selected: None (Click or WASD)', {
      fontSize: '16px',
      fontStyle: 'bold',
      color: COLORS.goldHex
    });

    this.historyLabel = this.add.text(24, GAME_HEIGHT - 26, 'Rewind History: 0 frames', {
      fontSize: '13px',
      color: COLORS.rewindCyanHex
    });

    this.historyBg = this.add.rectangle(360, GAME_HEIGHT - 20, 200, 10, 0x1e293b).setOrigin(0, 0.5);
    this.historyFill = this.add.rectangle(360, GAME_HEIGHT - 20, 0, 10, COLORS.rewindCyan).setOrigin(0, 0.5);

    // Interactive & Rewind buttons
    this.createHudButton(GAME_WIDTH - 240, GAME_HEIGHT - 32, 'INTERACT (E)', () => EventBus.emit('hud-interact'), 140);

    const rewindBtn = this.createHudButton(GAME_WIDTH - 90, GAME_HEIGHT - 32, 'HOLD REWIND (R)', null, 150, COLORS.rewindCyan);
    rewindBtn.on('pointerdown', () => EventBus.emit('hud-rewind-down'));
    rewindBtn.on('pointerup', () => EventBus.emit('hud-rewind-up'));
    rewindBtn.on('pointerout', () => EventBus.emit('hud-rewind-up'));

    // Warning banner
    this.warningBanner = this.add
      .text(GAME_WIDTH / 2, 82, '⚠ WARNING: CRITICAL PRESSURE! OPEN RELIEF OR REWIND! ⚠', {
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#dc2626',
        padding: { x: 14, y: 6 }
      })
      .setOrigin(0.5)
      .setVisible(false);

    // Tutorial box
    if (gameState.data.showTutorialHints && this.levelData.tutorialSteps?.length) {
      const tutBg = this.add.graphics();
      tutBg.fillStyle(0x0f172a, 0.86);
      tutBg.fillRoundedRect(24, 68, 520, 94, 8);
      tutBg.lineStyle(1, COLORS.steamBlue, 0.6);
      tutBg.strokeRoundedRect(24, 68, 520, 94, 8);

      this.add.text(36, 76, this.levelData.tutorialSteps.join('\n'), {
        fontSize: '12px',
        color: '#e2e8f0',
        lineSpacing: 4
      });
    }

    EventBus.on('hud-update', this.onHudUpdate, this);
    this.events.once('shutdown', () => {
      EventBus.off('hud-update', this.onHudUpdate, this);
    });
  }

  createHudButton(x, y, label, onClick, width = 110, borderColor = COLORS.copper) {
    const btn = this.add.container(x, y);
    const bg = this.add.rectangle(0, 0, width, 36, 0x1e293b, 1).setStrokeStyle(2, borderColor);
    const txt = this.add.text(0, 0, label, { fontSize: '12px', fontStyle: 'bold', color: '#f8fafc' }).setOrigin(0.5);
    btn.add([bg, txt]);
    btn.setSize(width, 36);
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerover', () => bg.setFillStyle(0x334155));
    btn.on('pointerout', () => bg.setFillStyle(0x1e293b));
    if (onClick) btn.on('pointerdown', onClick);
    return btn;
  }

  onHudUpdate(data) {
    if (!this.scene.isActive()) return;
    this.timerText.setText(`Time: ${data.elapsed.toFixed(1)}s`);
    this.pressureText.setText(`Pressure: ${Math.round(data.pressure)} PSI`);
    this.pressureText.setColor(data.isWarning ? COLORS.dangerRedHex : COLORS.steamBlueHex);

    this.statusText.setText(data.progress > 0 ? 'Machine: STABILIZING...' : 'Machine: STANDBY');
    this.statusText.setColor(data.progress > 0 ? COLORS.successGreenHex : '#e2e8f0');
    this.progressFill.width = 150 * data.progress;

    this.selectedText.setText(
      data.selectedName ? `Selected: ${data.selectedName}` : 'Selected: None (Click or WASD)'
    );
    this.historyLabel.setText(`Rewind History: ${data.historyCount} frames`);
    this.historyFill.width = 200 * data.historyRatio;

    this.warningBanner.setVisible(data.isWarning);
  }
}
