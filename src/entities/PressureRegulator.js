import { COLORS } from '../config/gameConfig.js';

export class PressureRegulator {
  constructor(scene, config, onToggle) {
    this.scene = scene;
    this.id = config.id || 'REG1';
    this.x = config.x;
    this.y = config.y;
    this.isActive = config.initialActive ?? false;
    this.onToggle = onToggle;

    this.container = scene.add.container(this.x, this.y).setDepth(7);
    this.draw();
    this.setupInteraction();
  }

  draw() {
    this.bg = this.scene.add.rectangle(0, 0, 96, 44, 0x1e293b, 1);
    this.bg.setStrokeStyle(2, this.isActive ? COLORS.steamBlue : COLORS.copper);

    this.label = this.scene.add
      .text(0, -8, 'REGULATOR', {
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#f8fafc'
      })
      .setOrigin(0.5);

    this.statusText = this.scene.add
      .text(0, 9, this.isActive ? 'ACTIVE' : 'BYPASS', {
        fontSize: '11px',
        fontStyle: 'bold',
        color: this.isActive ? COLORS.steamBlueHex : COLORS.silverHex
      })
      .setOrigin(0.5);

    this.container.add([this.bg, this.label, this.statusText]);
  }

  setupInteraction() {
    this.container.setSize(96, 44);
    this.container.setInteractive({ useHandCursor: true });
    this.container.on('pointerdown', () => {
      this.isActive = !this.isActive;
      this.bg.setStrokeStyle(2, this.isActive ? COLORS.steamBlue : COLORS.copper);
      this.statusText.setText(this.isActive ? 'ACTIVE' : 'BYPASS');
      this.statusText.setColor(this.isActive ? COLORS.steamBlueHex : COLORS.silverHex);
      if (this.onToggle) this.onToggle(this);
    });
  }
}
