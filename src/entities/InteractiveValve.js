import { COLORS } from '../config/gameConfig.js';

export class InteractiveValve {
  constructor(scene, config, onSelect, onToggle) {
    this.scene = scene;
    this.id = config.id;
    this.name = config.name || config.id;
    this.type = 'Valve';
    this.x = config.x;
    this.y = config.y;
    this.isOpen = config.initialOpen ?? false;
    this.flowMultiplier = config.flowMultiplier ?? 1.0;
    this.isSelected = false;
    this.isRewinding = false;
    this.targetAngle = this.isOpen ? 90 : 0;

    this.onSelect = onSelect;
    this.onToggle = onToggle;

    this.container = scene.add.container(this.x, this.y).setDepth(8);
    this.draw();
    this.setupInteraction();
  }

  draw() {
    this.selectionRing = this.scene.add.circle(0, 0, 34, 0x000000, 0);
    this.selectionRing.setStrokeStyle(3, COLORS.gold, 0);

    this.rewindAura = this.scene.add.circle(0, 0, 38, COLORS.rewindCyan, 0);

    const base = this.scene.add.circle(0, 0, 24, 0x1e293b, 1);
    base.setStrokeStyle(3, COLORS.copper);

    // Valve wheel
    this.wheel = this.scene.add.container(0, 0);
    const wheelGfx = this.scene.add.graphics();
    wheelGfx.lineStyle(4, this.isOpen ? COLORS.steamBlue : COLORS.steamOrange, 1);
    wheelGfx.strokeCircle(0, 0, 17);
    wheelGfx.lineBetween(-17, 0, 17, 0);
    wheelGfx.lineBetween(0, -17, 0, 17);
    wheelGfx.fillStyle(COLORS.silver, 1);
    wheelGfx.fillCircle(0, 0, 5);
    this.wheel.add(wheelGfx);
    this.wheelGfx = wheelGfx;
    this.wheel.angle = this.targetAngle;

    this.label = this.scene.add
      .text(0, -38, this.name, {
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f8fafc',
        backgroundColor: '#0f172acc',
        padding: { x: 4, y: 2 }
      })
      .setOrigin(0.5);

    this.stateText = this.scene.add
      .text(0, 36, this.isOpen ? 'OPEN' : 'CLOSED', {
        fontSize: '11px',
        fontStyle: 'bold',
        color: this.isOpen ? COLORS.steamBlueHex : COLORS.steamOrangeHex
      })
      .setOrigin(0.5);

    this.container.add([this.rewindAura, this.selectionRing, base, this.wheel, this.label, this.stateText]);
  }

  setupInteraction() {
    this.container.setSize(60, 60);
    this.container.setInteractive({ useHandCursor: true });
    this.container.on('pointerdown', () => {
      if (this.onSelect) this.onSelect(this);
      this.toggle();
    });
  }

  toggle() {
    this.setOpen(!this.isOpen);
    if (this.onToggle) this.onToggle(this);
  }

  setOpen(open) {
    this.isOpen = open;
    this.targetAngle = this.isOpen ? 90 : 0;
    this.stateText.setText(this.isOpen ? 'OPEN' : 'CLOSED');
    this.stateText.setColor(this.isOpen ? COLORS.steamBlueHex : COLORS.steamOrangeHex);

    this.wheelGfx.clear();
    this.wheelGfx.lineStyle(4, this.isOpen ? COLORS.steamBlue : COLORS.steamOrange, 1);
    this.wheelGfx.strokeCircle(0, 0, 17);
    this.wheelGfx.lineBetween(-17, 0, 17, 0);
    this.wheelGfx.lineBetween(0, -17, 0, 17);
    this.wheelGfx.fillStyle(COLORS.silver, 1);
    this.wheelGfx.fillCircle(0, 0, 5);
  }

  setSelected(selected) {
    this.isSelected = selected;
    this.selectionRing.setStrokeStyle(3, COLORS.gold, selected ? 1 : 0);
  }

  setRewinding(rewinding) {
    this.isRewinding = rewinding;
    this.rewindAura.setFillStyle(COLORS.rewindCyan, rewinding ? 0.28 : 0);
  }

  update(dt) {
    // Smoothly interpolate wheel angle
    const diff = this.targetAngle - this.wheel.angle;
    if (Math.abs(diff) > 0.5) {
      this.wheel.angle += diff * Math.min(1, dt * 0.015);
    } else {
      this.wheel.angle = this.targetAngle;
    }
  }

  getStateSnapshot() {
    return {
      x: this.container.x,
      y: this.container.y,
      rotation: this.wheel.angle,
      isOpen: this.isOpen,
      activated: this.isOpen
    };
  }

  applyStateSnapshot(snapshot) {
    this.container.x = snapshot.x;
    this.container.y = snapshot.y;
    this.wheel.angle = snapshot.rotation;
    if (this.isOpen !== snapshot.isOpen) {
      this.setOpen(snapshot.isOpen);
    }
  }
}
