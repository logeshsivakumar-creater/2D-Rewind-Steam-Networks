import { COLORS } from '../config/gameConfig.js';

export class OutputMachine {
  constructor(scene, config) {
    this.scene = scene;
    this.id = config.id || 'OUTPUT';
    this.x = config.x;
    this.y = config.y;
    this.requiredMin = config.requiredMin ?? 45;
    this.requiredMax = config.requiredMax ?? 65;
    this.holdTimeRequired = config.holdTimeRequired ?? 2.0; // seconds stabilized
    this.stabilizedTimer = 0;
    this.activated = false;
    this.currentPressure = 0;

    this.container = scene.add.container(this.x, this.y).setDepth(5);
    this.draw();
  }

  draw() {
    const g = this.scene.add.graphics();
    g.fillStyle(0x1b2430, 1);
    g.fillRoundedRect(-44, -44, 88, 88, 10);
    g.lineStyle(3, COLORS.silver, 1);
    g.strokeRoundedRect(-44, -44, 88, 88, 10);

    this.statusRing = this.scene.add.circle(0, -4, 20, 0x334155, 1);
    this.statusRing.setStrokeStyle(3, COLORS.steamBlue);

    this.labelText = this.scene.add
      .text(0, -32, 'OUTPUT', {
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f8fafc'
      })
      .setOrigin(0.5);

    this.targetText = this.scene.add
      .text(0, 28, `${this.requiredMin}-${this.requiredMax} PSI`, {
        fontSize: '11px',
        color: COLORS.goldHex
      })
      .setOrigin(0.5);

    this.container.add([g, this.statusRing, this.labelText, this.targetText]);
  }

  update(dtSeconds, pressure) {
    this.currentPressure = pressure;
    const inRange = pressure >= this.requiredMin && pressure <= this.requiredMax;

    if (inRange) {
      this.stabilizedTimer = Math.min(this.holdTimeRequired, this.stabilizedTimer + dtSeconds);
      this.statusRing.setFillStyle(COLORS.successGreen, 0.9);
      if (this.stabilizedTimer >= this.holdTimeRequired) {
        this.activated = true;
      }
    } else {
      this.stabilizedTimer = Math.max(0, this.stabilizedTimer - dtSeconds * 0.8);
      this.statusRing.setFillStyle(pressure > this.requiredMax ? COLORS.dangerRed : 0x334155, 1);
    }
  }

  getProgress() {
    return Math.min(1, this.stabilizedTimer / this.holdTimeRequired);
  }
}
