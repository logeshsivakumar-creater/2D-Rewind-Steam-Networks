import { COLORS, GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig.js';

export class FactoryEnvironment {
  constructor(scene) {
    this.scene = scene;
    this.gears = [];
    this.createBackground();
    this.createGears();
  }

  createBackground() {
    const gfx = this.scene.add.graphics();
    gfx.setDepth(0);

    // Dark factory base
    gfx.fillStyle(COLORS.bgDark, 1);
    gfx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Subtle steel plate grid
    gfx.lineStyle(1, 0x1a2330, 0.45);
    for (let x = 0; x < GAME_WIDTH; x += 80) {
      gfx.lineBetween(x, 0, x, GAME_HEIGHT);
    }
    for (let y = 0; y < GAME_HEIGHT; y += 80) {
      gfx.lineBetween(0, y, GAME_WIDTH, y);
    }

    // Structural vertical I-beams
    const beamPositions = [140, 640, 1140];
    beamPositions.forEach((bx) => {
      gfx.fillStyle(0x161d26, 0.85);
      gfx.fillRect(bx - 16, 65, 32, GAME_HEIGHT - 125);
      gfx.lineStyle(2, 0x2a3646, 0.8);
      gfx.strokeRect(bx - 16, 65, 32, GAME_HEIGHT - 125);

      // Rivets
      gfx.fillStyle(COLORS.bronze, 0.45);
      for (let ry = 90; ry < GAME_HEIGHT - 70; ry += 60) {
        gfx.fillCircle(bx - 8, ry, 2.5);
        gfx.fillCircle(bx + 8, ry, 2.5);
      }
    });

    // Playfield frame
    gfx.lineStyle(3, COLORS.copper, 0.5);
    gfx.strokeRoundedRect(24, 72, GAME_WIDTH - 48, GAME_HEIGHT - 144, 8);
  }

  createGears() {
    const gearSpecs = [
      { x: 110, y: 150, radius: 55, teeth: 10, color: COLORS.copper, speed: 14000, dir: 1 },
      { x: 1165, y: 560, radius: 68, teeth: 12, color: COLORS.bronze, speed: 18000, dir: -1 },
      { x: 1160, y: 160, radius: 42, teeth: 8, color: COLORS.silver, speed: 11000, dir: 1 }
    ];

    gearSpecs.forEach((spec) => {
      const g = this.scene.add.graphics({ x: spec.x, y: spec.y });
      g.setDepth(1);
      g.lineStyle(4, spec.color, 0.25);
      g.strokeCircle(0, 0, spec.radius);
      g.strokeCircle(0, 0, spec.radius * 0.45);
      for (let i = 0; i < spec.teeth; i++) {
        const angle = (i / spec.teeth) * Math.PI * 2;
        g.lineBetween(
          Math.cos(angle) * (spec.radius - 3),
          Math.sin(angle) * (spec.radius - 3),
          Math.cos(angle) * (spec.radius + 10),
          Math.sin(angle) * (spec.radius + 10)
        );
      }
      this.scene.tweens.add({
        targets: g,
        angle: 360 * spec.dir,
        duration: spec.speed,
        repeat: -1
      });
      this.gears.push(g);
    });
  }
}
