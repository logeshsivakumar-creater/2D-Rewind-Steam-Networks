import { COLORS } from '../config/gameConfig.js';

export class SteamGenerator {
  constructor(scene, config) {
    this.scene = scene;
    this.id = config.id;
    this.x = config.x;
    this.y = config.y;
    this.baseOutput = config.baseOutput ?? 45;
    this.pulseAmplitude = config.pulseAmplitude ?? 0;
    this.pulseSpeed = config.pulseSpeed ?? 0.002;
    this.currentOutput = this.baseOutput;
    this.elapsed = 0;

    this.container = scene.add.container(this.x, this.y).setDepth(5);
    this.draw();
  }

  draw() {
    const g = this.scene.add.graphics();
    // Boiler body
    g.fillStyle(0x2a1f18, 1);
    g.fillRoundedRect(-38, -44, 76, 88, 10);
    g.lineStyle(3, COLORS.copper, 1);
    g.strokeRoundedRect(-38, -44, 76, 88, 10);

    // Top dome
    g.fillStyle(COLORS.bronze, 0.9);
    g.fillRoundedRect(-26, -56, 52, 16, 6);

    // Rivets
    g.fillStyle(COLORS.silver, 0.9);
    [-30, 30].forEach((rx) => {
      [-36, 0, 36].forEach((ry) => {
        g.fillCircle(rx, ry, 2.5);
      });
    });

    this.coreGlow = this.scene.add.circle(0, 6, 18, COLORS.steamOrange, 0.85);
    const label = this.scene.add
      .text(0, -24, this.id, {
        fontSize: '12px',
        fontStyle: 'bold',
        color: COLORS.goldHex
      })
      .setOrigin(0.5);

    this.outputText = this.scene.add
      .text(0, 30, `${Math.round(this.currentOutput)} PSI`, {
        fontSize: '11px',
        color: '#f8fafc'
      })
      .setOrigin(0.5);

    this.container.add([g, this.coreGlow, label, this.outputText]);
  }

  update(dt) {
    this.elapsed += dt;
    if (this.pulseAmplitude > 0) {
      this.currentOutput = this.baseOutput + Math.sin(this.elapsed * this.pulseSpeed) * this.pulseAmplitude;
    } else {
      this.currentOutput = this.baseOutput;
    }
    const intensity = Math.min(1, Math.max(0.3, this.currentOutput / 80));
    this.coreGlow.setAlpha(0.5 + intensity * 0.5);
    this.outputText.setText(`${Math.round(this.currentOutput)} PSI`);
  }
}
