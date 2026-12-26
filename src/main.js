import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS } from './config/gameConfig.js';
import { BootScene } from './scenes/BootScene.js';
import { MainMenuScene } from './scenes/MainMenuScene.js';
import { LevelSelectScene, HowToPlayScene, SettingsScene, CreditsScene } from './scenes/MenuSubScenes.js';
import { GameScene } from './scenes/GameScene.js';
import { HUDScene } from './scenes/HUDScene.js';
import { PauseScene } from './scenes/PauseScene.js';
import { LevelCompleteScene, GameOverScene } from './scenes/OutcomeScenes.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: COLORS.bgDark,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [
    BootScene,
    MainMenuScene,
    LevelSelectScene,
    HowToPlayScene,
    SettingsScene,
    CreditsScene,
    GameScene,
    HUDScene,
    PauseScene,
    LevelCompleteScene,
    GameOverScene
  ]
};

export const game = new Phaser.Game(config);
