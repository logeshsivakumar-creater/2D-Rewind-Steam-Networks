export const COLORS = {
  bgDark: 0x0b0f14,
  bgPanel: 0x151c24,
  bgPanelHex: '#151c24',
  copper: 0xb87333,
  copperHex: '#b87333',
  bronze: 0xcd7f32,
  bronzeHex: '#cd7f32',
  silver: 0xc0c8d0,
  silverHex: '#c0c8d0',
  steamBlue: 0x38bdf8,
  steamBlueHex: '#38bdf8',
  steamOrange: 0xf97316,
  steamOrangeHex: '#f97316',
  dangerRed: 0xef4444,
  dangerRedHex: '#ef4444',
  successGreen: 0x22c55e,
  successGreenHex: '#22c55e',
  rewindCyan: 0x06b6d4,
  rewindCyanHex: '#06b6d4',
  gold: 0xfbbf24,
  goldHex: '#fbbf24'
};

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const REWIND_CONFIG = {
  maxHistoryFrames: 300, // 5 seconds at 60fps or 10s at 30fps snapshots
  snapshotIntervalMs: 50, // record every 50ms -> 300 * 50ms = 15 seconds of history!
  rewindStepMs: 40
};
