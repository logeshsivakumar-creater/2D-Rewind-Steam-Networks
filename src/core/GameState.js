const STORAGE_KEY = 'g1435_rewind_steam_networks_save_v1';

class GameStateManager {
  constructor() {
    this.data = this.load();
  }

  getDefaultState() {
    return {
      unlockedLevel: 1,
      completedLevels: [],
      bestTimes: {},
      soundEnabled: true,
      musicVolume: 0.5,
      sfxVolume: 0.8,
      showTutorialHints: true
    };
  }

  load() {
    try {
      if (typeof localStorage === 'undefined') return this.getDefaultState();
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return this.getDefaultState();
      return { ...this.getDefaultState(), ...JSON.parse(raw) };
    } catch {
      return this.getDefaultState();
    }
  }

  save() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  completeLevel(levelId, timeSeconds) {
    if (!this.data.completedLevels.includes(levelId)) {
      this.data.completedLevels.push(levelId);
    }
    if (levelId >= this.data.unlockedLevel && levelId < 2) {
      this.data.unlockedLevel = levelId + 1;
    }
    const prevBest = this.data.bestTimes[levelId];
    if (prevBest === undefined || timeSeconds < prevBest) {
      this.data.bestTimes[levelId] = Math.round(timeSeconds * 10) / 10;
    }
    this.save();
  }

  toggleSound() {
    this.data.soundEnabled = !this.data.soundEnabled;
    this.save();
    return this.data.soundEnabled;
  }

  resetProgress() {
    this.data = this.getDefaultState();
    this.save();
  }
}

export const gameState = new GameStateManager();
