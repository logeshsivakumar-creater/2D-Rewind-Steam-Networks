import { COLORS } from '../config/gameConfig.js';

export class MovingBlocker {
  constructor(scene, config, onSelect) {
    this.scene = scene;
    this.id = config.id;
    this.name = config.name || config.id;
    this.type = 'Blocker';
    this.baseX = config.x;
    this.baseY = config.y;
    this.travel = config.travel ?? 55;
    this.speed = config.speed ?? 0.0022;
    this.phase = config.phase ?? 0;
    this.isBlocking = false;
    this.isSelected = false;
    this.isRewinding = false;
    this.onSelect = onSelect;

    this.container = scene.add.container(this.baseX, this.baseY).setDepth(9);
    this.draw();
    this.setupInteraction();
  }

  draw() {
    this.selectionRing = this.scene.add.rectangle(0, 0, 44, 54, 0x000000, 0);
    this.selectionRing.setStrokeStyle(3, COLORS.gold, 0);

    this.rewindAura = this.scene.add.rectangle(0, 0, 50, 60, COLORS.rewindCyan, 0);

    this.body = this.scene.add.rectangle(0, 0, 32, 42, 0x334155, 1);
    this.body.setStrokeStyle(3, COLORS.bronze);

    const hazard = this.scene.add.graphics();
    hazard.lineStyle(3, COLORS.steamOrange, 0.9);
    hazard.lineBetween(-10, -12, 10, 12);
    hazard.lineBetween(-10, 12, 10, -12);

    this.label = this.scene.add
      .text(0, -32, this.id, {
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#f8fafc',
        backgroundColor: '#0f172acc',
        padding: { x: 4, y: 1 }
      })
      .setOrigin(0.5);

    this.container.add([this.rewindAura, this.selectionRing, this.body, hazard, this.label]);
  }

  setupInteraction() {
    this.container.setSize(48, 56);
    this.container.setInteractive({ useHandCursor: true });
    this.container.on('pointerdown', () => {
      if (this.onSelect) this.onSelect(this);
    });
  }

  setSelected(selected) {
    this.isSelected = selected;
    this.selectionRing.setStrokeStyle(3, COLORS.gold, selected ? 1 : 0);
  }

  setRewinding(rewinding) {
    this.isRewinding = rewinding;
    this.rewindAura.setFillStyle(COLORS.rewindCyan, rewinding ? 0.3 : 0);
  }

  update(dtMs) {
    if (!this.isRewinding) {
      this.phase += dtMs * this.speed;
      const offsetY = Math.sin(this.phase) * this.travel;
      this.container.y = this.baseY + offsetY;
    }
    this.isBlocking = Math.abs(this.container.y - this.baseY) < 20;
    this.body.setStrokeStyle(3, this.isBlocking ? COLORS.dangerRed : COLORS.bronze);
  }

  getStateSnapshot() {
    return {
      x: this.container.x,
      y: this.container.y,
      phase: this.phase,
      rotation: 0,
      activated: this.isBlocking
    };
  }

  applyStateSnapshot(snapshot) {
    this.container.x = snapshot.x;
    this.container.y = snapshot.y;
    this.phase = snapshot.phase;
    this.isBlocking = Math.abs(this.container.y - this.baseY) < 20;
  }
}
