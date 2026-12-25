(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const LOGICAL_WIDTH = 960;
  const LOGICAL_HEIGHT = 540;

  const gameState = {
    currentLevel: 1,
    level2Unlocked: false,
    lastTime: 0,
    elapsed: 0,
  };

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = LOGICAL_WIDTH * dpr;
    canvas.height = LOGICAL_HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function update(dt) {
    gameState.elapsed += dt;
  }

  function drawBlueprintGrid() {
    ctx.fillStyle = "#12161c";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    ctx.strokeStyle = "rgba(155, 231, 255, 0.06)";
    ctx.lineWidth = 1;

    const step = 40;
    for (let x = 0; x <= LOGICAL_WIDTH; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, LOGICAL_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y <= LOGICAL_HEIGHT; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(LOGICAL_WIDTH, y);
      ctx.stroke();
    }
  }

  function render() {
    drawBlueprintGrid();

    ctx.fillStyle = "#d4a359";
    ctx.font = "700 26px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("REWIND STEAM NETWORKS", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 14);

    ctx.fillStyle = "#93a0b3";
    ctx.font = "500 15px 'Segoe UI', sans-serif";
    ctx.fillText(
      `Canvas Initialized • Level ${gameState.currentLevel} Ready`,
      LOGICAL_WIDTH / 2,
      LOGICAL_HEIGHT / 2 + 18
    );
  }

  function gameLoop(timestamp) {
    const dt = Math.min((timestamp - gameState.lastTime) / 1000 || 0, 0.1);
    gameState.lastTime = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  function bindEvents() {
    window.addEventListener("resize", resizeCanvas);

    document.getElementById("btn-restart").addEventListener("click", () => {
      gameState.elapsed = 0;
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "r" || e.key === "R") {
        gameState.elapsed = 0;
      }
    });
  }

  function init() {
    resizeCanvas();
    bindEvents();
    requestAnimationFrame(gameLoop);
  }

  init();
})();
