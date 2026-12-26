import { COLORS } from '../config/gameConfig.js';

export function createSteampunkButton(scene, x, y, label, onClick, width = 280, height = 50) {
  const container = scene.add.container(x, y);

  const bg = scene.add.graphics();
  const drawBg = (fillColor, borderColor, glow = false) => {
    bg.clear();
    if (glow) {
      bg.lineStyle(4, COLORS.steamOrange, 0.35);
      bg.strokeRoundedRect(-width / 2 - 3, -height / 2 - 3, width + 6, height + 6, 8);
    }
    bg.fillStyle(fillColor, 0.95);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, 6);
    bg.lineStyle(2, borderColor, 1);
    bg.strokeRoundedRect(-width / 2, -height / 2, width, height, 6);

    // Corner rivets
    bg.fillStyle(COLORS.silver, 0.85);
    const rx = width / 2 - 10;
    const ry = height / 2 - 10;
    bg.fillCircle(-rx, -ry, 3);
    bg.fillCircle(rx, -ry, 3);
    bg.fillCircle(-rx, ry, 3);
    bg.fillCircle(rx, ry, 3);
  };

  drawBg(0x1e293b, COLORS.copper);

  const text = scene.add
    .text(0, 0, label, {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#f8fafc',
      letterSpacing: 1
    })
    .setOrigin(0.5);

  container.add([bg, text]);
  container.setSize(width, height);
  container.setInteractive({ useHandCursor: true });

  container.on('pointerover', () => {
    drawBg(0x2d3748, COLORS.steamOrange, true);
    text.setColor(COLORS.goldHex);
    scene.tweens.add({ targets: container, scaleX: 1.03, scaleY: 1.03, duration: 100 });
  });

  container.on('pointerout', () => {
    drawBg(0x1e293b, COLORS.copper, false);
    text.setColor('#f8fafc');
    scene.tweens.add({ targets: container, scaleX: 1, scaleY: 1, duration: 100 });
  });

  container.on('pointerdown', () => {
    scene.tweens.add({
      targets: container,
      scaleX: 0.97,
      scaleY: 0.97,
      duration: 60,
      yoyo: true,
      onComplete: () => onClick && onClick()
    });
  });

  return { container, text, setLabel: (newLabel) => text.setText(newLabel) };
}

export function drawFactoryBackdrop(scene, width, height) {
  const gfx = scene.add.graphics();
  gfx.fillStyle(COLORS.bgDark, 1);
  gfx.fillRect(0, 0, width, height);

  // Subtle industrial grid
  gfx.lineStyle(1, 0x1e293b, 0.35);
  for (let x = 0; x < width; x += 64) {
    gfx.lineBetween(x, 0, x, height);
  }
  for (let y = 0; y < height; y += 64) {
    gfx.lineBetween(0, y, width, y);
  }

  // Decorative background pipes
  gfx.lineStyle(14, 0x242c37, 0.8);
  gfx.lineBetween(0, 110, width, 110);
  gfx.lineBetween(0, height - 90, width, height - 90);
  gfx.lineStyle(4, COLORS.copper, 0.35);
  gfx.lineBetween(0, 110, width, 110);
  gfx.lineBetween(0, height - 90, width, height - 90);

  return gfx;
}
