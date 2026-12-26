import { COLORS } from '../config/gameConfig.js';

export class PipeSegment {
  constructor(scene, config) {
    this.scene = scene;
    this.id = config.id;
    this.points = config.points; // Array of {x, y}
    this.pressure = 0;
    this.flowOffset = 0;

    this.bgGfx = scene.add.graphics().setDepth(2);
    this.flowGfx = scene.add.graphics().setDepth(3);
    this.drawBase();
  }

  drawBase() {
    const g = this.bgGfx;
    g.clear();

    // Outer metallic pipe
    g.lineStyle(18, 0x2b3440, 1);
    this.strokePath(g);

    // Copper/bronze trim
    g.lineStyle(12, 0x475569, 1);
    this.strokePath(g);

    // Connecting joints at vertices
    this.points.forEach((pt) => {
      g.fillStyle(COLORS.copper, 1);
      g.fillCircle(pt.x, pt.y, 11);
      g.lineStyle(2, COLORS.silver, 0.8);
      g.strokeCircle(pt.x, pt.y, 11);
    });
  }

  strokePath(g) {
    if (this.points.length < 2) return;
    g.beginPath();
    g.moveTo(this.points[0].x, this.points[0].y);
    for (let i = 1; i < this.points.length; i++) {
      g.lineTo(this.points[i].x, this.points[i].y);
    }
    g.strokePath();
  }

  update(dt, pressure) {
    this.pressure = pressure;
    this.flowOffset = (this.flowOffset + dt * (0.04 + pressure * 0.002)) % 24;

    const g = this.flowGfx;
    g.clear();
    if (pressure <= 1) return;

    const isHigh = pressure > 75;
    const color = isHigh ? COLORS.steamOrange : COLORS.steamBlue;
    const alpha = Math.min(0.9, 0.2 + pressure / 100);

    g.lineStyle(5, color, alpha);
    this.strokePath(g);

    // Animated steam flow pulses along segments
    g.fillStyle(0xffffff, alpha);
    for (let i = 0; i < this.points.length - 1; i++) {
      const p1 = this.points[i];
      const p2 = this.points[i + 1];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy);
      if (len < 1) continue;
      for (let d = this.flowOffset; d < len; d += 24) {
        const t = d / len;
        g.fillCircle(p1.x + dx * t, p1.y + dy * t, 2.5);
      }
    }
  }
}
