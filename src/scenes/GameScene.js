import Phaser from 'phaser';
import { EventBus } from '../core/EventBus.js';
import { gameState } from '../core/GameState.js';
import { FactoryEnvironment } from '../environment/FactoryEnvironment.js';
import { SteamGenerator } from '../entities/SteamGenerator.js';
import { PipeSegment } from '../entities/PipeSegment.js';
import { InteractiveValve } from '../entities/InteractiveValve.js';
import { MovingBlocker } from '../entities/MovingBlocker.js';
import { PressureRegulator } from '../entities/PressureRegulator.js';
import { PressureGauge } from '../entities/PressureGauge.js';
import { OutputMachine } from '../entities/OutputMachine.js';
import { SteamPhysics } from '../simulation/SteamPhysics.js';
import { ObjectRewindManager } from '../rewind/ObjectRewindManager.js';
import { RewindController } from '../rewind/RewindController.js';
import { soundManager } from '../audio/SoundManager.js';
import { LEVEL_1_DATA } from '../levels/level1Data.js';
import { LEVEL_2_DATA } from '../levels/level2Data.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  init(data) {
    this.levelId = data?.levelId ?? 1;
    this.levelData = this.levelId === 2 ? LEVEL_2_DATA : LEVEL_1_DATA;
  }

  create() {
    this.elapsedSeconds = 0;
    this.warningSoundCooldown = 0;
    this.finished = false;

    new FactoryEnvironment(this);

    // Build Pipes
    this.pipes = this.levelData.pipes.map((p) => new PipeSegment(this, p));

    // Build Generators
    this.generators = this.levelData.generators.map((g) => new SteamGenerator(this, g));

    // Build Output Machine
    this.outputMachine = new OutputMachine(this, this.levelData.output);

    // Build Gauges
    this.gauges = this.levelData.gauges.map((g) => new PressureGauge(this, g));

    // Build Rewind Manager & Controller
    this.rewindManager = new ObjectRewindManager();
    this.rewindController = new RewindController(this, this.rewindManager);

    // Build Selectable Interactive Objects (Valves & Blockers)
    this.selectableObjects = [];
    this.valvesMap = {};
    this.blockersMap = {};

    this.levelData.valves.forEach((vCfg) => {
      const valve = new InteractiveValve(
        this,
        vCfg,
        (obj) => this.rewindController.setSelectedObject(obj),
        () => soundManager.playValve()
      );
      this.valvesMap[valve.id] = valve;
      this.selectableObjects.push(valve);
      this.rewindManager.registerObject(valve);
    });

    (this.levelData.blockers || []).forEach((bCfg) => {
      const blocker = new MovingBlocker(this, bCfg, (obj) => this.rewindController.setSelectedObject(obj));
      this.blockersMap[blocker.id] = blocker;
      this.selectableObjects.push(blocker);
      this.rewindManager.registerObject(blocker);
    });

    this.regulator = this.levelData.regulator
      ? new PressureRegulator(this, this.levelData.regulator, () => soundManager.playValve())
      : null;

    if (this.selectableObjects.length > 0) {
      this.rewindController.setSelectedObject(this.selectableObjects[0]);
    }

    this.physicsSim = new SteamPhysics();

    // Steam particles
    this.steamParticles = this.add.particles(0, 0, 'steam_particle', {
      speed: { min: 15, max: 45 },
      scale: { start: 0.25, end: 0.7 },
      alpha: { start: 0.35, end: 0 },
      lifespan: 900,
      frequency: 120,
      emitting: true
    }).setDepth(6);

    // Launch HUD
    this.scene.launch('HUDScene', { levelData: this.levelData });

    this.setupInputs();
    this.setupEvents();
  }

  setupInputs() {
    const cycleSelection = (dir) => {
      if (this.selectableObjects.length === 0) return;
      const idx = this.selectableObjects.indexOf(this.rewindController.selectedObject);
      const next = (idx + dir + this.selectableObjects.length) % this.selectableObjects.length;
      this.rewindController.setSelectedObject(this.selectableObjects[next]);
    };

    this.input.keyboard.on('keydown-A', () => cycleSelection(-1));
    this.input.keyboard.on('keydown-LEFT', () => cycleSelection(-1));
    this.input.keyboard.on('keydown-W', () => cycleSelection(-1));
    this.input.keyboard.on('keydown-UP', () => cycleSelection(-1));

    this.input.keyboard.on('keydown-D', () => cycleSelection(1));
    this.input.keyboard.on('keydown-RIGHT', () => cycleSelection(1));
    this.input.keyboard.on('keydown-S', () => cycleSelection(1));
    this.input.keyboard.on('keydown-DOWN', () => cycleSelection(1));

    this.input.keyboard.on('keydown-E', () => this.interactSelected());
    this.input.keyboard.on('keydown-ESC', () => this.pauseGame());
    this.input.keyboard.on('keydown-SPACE', () => this.pauseGame());
  }

  setupEvents() {
    const onPause = () => this.pauseGame();
    const onRestart = () => {
      this.scene.stop('HUDScene');
      this.scene.restart({ levelId: this.levelId });
    };
    const onInteract = () => this.interactSelected();
    const onRewindDown = () => this.rewindController.setUIRewindHeld(true);
    const onRewindUp = () => this.rewindController.setUIRewindHeld(false);
    const onRewindStep = () => soundManager.playRewind();

    EventBus.on('hud-pause', onPause);
    EventBus.on('hud-restart', onRestart);
    EventBus.on('hud-interact', onInteract);
    EventBus.on('hud-rewind-down', onRewindDown);
    EventBus.on('hud-rewind-up', onRewindUp);
    EventBus.on('rewind-step', onRewindStep);

    this.events.once('shutdown', () => {
      EventBus.off('hud-pause', onPause);
      EventBus.off('hud-restart', onRestart);
      EventBus.off('hud-interact', onInteract);
      EventBus.off('hud-rewind-down', onRewindDown);
      EventBus.off('hud-rewind-up', onRewindUp);
      EventBus.off('rewind-step', onRewindStep);
    });
  }

  interactSelected() {
    const sel = this.rewindController.selectedObject;
    if (sel && sel.type === 'Valve') {
      sel.toggle();
    }
  }

  pauseGame() {
    if (this.finished) return;
    this.scene.pause('HUDScene');
    this.scene.pause();
    this.scene.launch('PauseScene', { levelId: this.levelId });
  }

  update(time, delta) {
    if (this.finished) return;
    const dtSeconds = delta / 1000;
    this.elapsedSeconds += dtSeconds;

    // 1. Rewind controller (only rewinds the single selected object)
    const activeRewindId = this.rewindController.update(delta);

    // 2. Record history for all non-rewinding objects
    this.rewindManager.recordStep(delta, activeRewindId);

    // 3. Update generators, valves, and blockers
    this.generators.forEach((g) => g.update(delta));
    Object.values(this.valvesMap).forEach((v) => v.update(delta));
    Object.values(this.blockersMap).forEach((b) => b.update(delta));

    // 4. Step steam physics
    const sim = this.physicsSim.step(dtSeconds, {
      mode: this.levelData.mode,
      generators: this.generators,
      valves: this.valvesMap,
      blockers: this.blockersMap,
      regulatorActive: this.regulator ? this.regulator.isActive : false
    });

    // 5. Update pipes, gauges, and output machine
    this.pipes.forEach((p) => p.update(delta, sim.currentPressure));
    this.gauges.forEach((g) => g.update(sim.currentPressure));
    this.outputMachine.update(dtSeconds, sim.currentPressure);

    // Emit steam particle from generator
    if (this.generators[0]) {
      this.steamParticles.setPosition(this.generators[0].x, this.generators[0].y - 52);
    }

    if (sim.isWarning) {
      this.warningSoundCooldown -= dtSeconds;
      if (this.warningSoundCooldown <= 0) {
        soundManager.playWarning();
        this.warningSoundCooldown = 0.7;
      }
    }

    // 6. Update HUD
    const sel = this.rewindController.selectedObject;
    EventBus.emit('hud-update', {
      elapsed: this.elapsedSeconds,
      pressure: sim.currentPressure,
      isWarning: sim.isWarning,
      progress: this.outputMachine.getProgress(),
      selectedName: sel ? sel.name : null,
      historyCount: sel ? this.rewindManager.getHistoryCount(sel.id) : 0,
      historyRatio: sel ? this.rewindManager.getHistoryRatio(sel.id) : 0
    });

    // 7. Win / Lose checks
    if (this.outputMachine.activated) {
      this.finished = true;
      soundManager.playVictory();
      gameState.completeLevel(this.levelId, this.elapsedSeconds);
      this.scene.stop('HUDScene');
      this.scene.start('LevelCompleteScene', { levelId: this.levelId, elapsed: this.elapsedSeconds });
    } else if (sim.isCriticalFailure) {
      this.finished = true;
      soundManager.playFailure();
      this.scene.stop('HUDScene');
      this.scene.start('GameOverScene', {
        levelId: this.levelId,
        reason: 'Critical Overpressure Failure! Pipe network ruptured.'
      });
    }
  }
}
