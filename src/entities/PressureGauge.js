import { COLORS } from '../config/gameConfig.js';

export class PressureGauge {
  constructor(scene, config) {
    this.scene = scene;
    this.id = config.id || 'GAUGE';
    this.x = config.x;
    this.y = config.y;
    this.maxPressure = config.maxPressure ?? 120;
    this.targetMin = config.targetMin ?? 45;
    this.targetMax = config.targetMax ?? 65;
    this.warningAt = config.warningAt ?? 85;
    this.currentValue = 0;

    this.container = scene.add.container(this.x, this.y).setDepth(7);
    this.draw();
  }

  draw() {
    const g = this.scene.add.graphics();
    // Outer copper bezel
    g.fillStyle(0x0f172a, 1);
    g.fillCircle(0, 0, 38);
    g.lineStyle(4, COLORS.copper, 1);
    g.strokeCircle(0, 0, 38);

    // Safe zone arc (green)
    const startAngle = Phaser.Math.DegToRad(135);
    const totalSweep = Phaser.Math.DegToRad(270);

    const minFrac = this.targetMin / this.maxPressure;
    const maxFrac = this.targetMax / this.maxPressure;
    const warnFrac = this.warningAt / this.maxPressure;

    g.lineStyle(5, COLORS.successGreen, 0.85);
    g.beginPath();
    g.arc(0, 0, 29, startAngle + totalSweep * minFrac, startAngle + totalSweep * maxFrac, false);
    g.strokePath();

    // Danger zone arc (red)
    g.lineStyle(5, COLORS.dangerRed, 0.85);
    g.beginPath();
    g.arc(0, 0, 29, startAngle + totalSweep * warnFrac, startAngle + totalSweep, false);
    g.strokePath();

    // Needle
    this.needle = this.scene.add.graphics();
    this.needle.lineStyle(3, COLORS.steamOrange, 1);
    this.needle.lineBetween(0, 4, 0, -26);
    this.needle.fillStyle(COLORS.silver, 1);
    this.needle.fillCircle(0, 0, 5);
    this.needle.angle = -135;

    this.valueText = this.scene.add
      .text(0, 18, '0 PSI', {
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#f8fafc'
      })
      .setOrigin(0.5);

    this.labelText = this.scene.add
      .text(0, 48, this.id, {
        fontSize: '11px',
        color: COLORS.silverHex
      })
      .setOrigin(0.5);

    this.container.add([g, this.needle, this.valueText, this.labelText]);
  }

  update(pressure) {
    this.currentValue += (pressure - this.currentValue) * 0.18;
    const frac = Math.min(1, Math.max(0, this.currentValue / this.maxPressure));
    this.needle.angle = -135 + frac * 270;
    this.valueText.setText(`${Math.round(this.currentValue)} PSI`);

    if (this.currentValue >= this.warningAt) {
      this.valueText.setColor(COLORS.dangerRedHex);
    } else if (this.currentValue >= this.targetMin && this.currentValue <= this.targetMax) {
      this.valueText.setColor(COLORS.successGreenHex);
    } else {
      this.valueText.setColor('#f8fafc');
    }
  }
}
