export const LEVEL_2_DATA = {
  id: 2,
  name: 'Level 2: The Unstable Steam Network',
  mode: 'level2',
  requiredMin: 50,
  requiredMax: 68,
  holdTimeRequired: 2.5,
  tutorialSteps: [
    '• Two generators pulse continuously. Moving Blockers (B1, B2) interrupt steam flow!',
    '• Select a Moving Blocker and hold [R] to rewind it out of the pipe!',
    '• Toggle Valves V1-V4 and the Pressure Regulator to stabilize Output at 50 - 68 PSI.'
  ],
  generators: [
    { id: 'GEN1', x: 180, y: 240, baseOutput: 45, pulseAmplitude: 14, pulseSpeed: 0.0025 },
    { id: 'GEN2', x: 180, y: 470, baseOutput: 42, pulseAmplitude: 12, pulseSpeed: 0.0032 }
  ],
  pipes: [
    { id: 'PIPE_TOP', points: [{ x: 220, y: 240 }, { x: 640, y: 240 }, { x: 640, y: 355 }] },
    { id: 'PIPE_BOT', points: [{ x: 220, y: 470 }, { x: 640, y: 470 }, { x: 640, y: 355 }] },
    { id: 'PIPE_MID', points: [{ x: 640, y: 355 }, { x: 980, y: 355 }] },
    { id: 'PIPE_RELIEF', points: [{ x: 800, y: 355 }, { x: 800, y: 210 }] }
  ],
  valves: [
    { id: 'V1', name: 'Top Valve (V1)', x: 350, y: 240, initialOpen: true },
    { id: 'V2', name: 'Bottom Valve (V2)', x: 350, y: 470, initialOpen: false },
    { id: 'V3', name: 'Merge Valve (V3)', x: 640, y: 355, initialOpen: true },
    { id: 'V4', name: 'Relief Valve (V4)', x: 800, y: 210, initialOpen: false }
  ],
  blockers: [
    { id: 'B1', name: 'Blocker B1', x: 500, y: 240, travel: 55, speed: 0.0022 },
    { id: 'B2', name: 'Blocker B2', x: 500, y: 470, travel: 55, speed: 0.0028 }
  ],
  regulator: { id: 'REG1', x: 730, y: 455, initialActive: false },
  gauges: [
    { id: 'BRANCH 1', x: 500, y: 150, targetMin: 30, targetMax: 60, warningAt: 85 },
    { id: 'OUTPUT GAUGE', x: 910, y: 245, targetMin: 50, targetMax: 68, warningAt: 85 }
  ],
  output: { id: 'FINAL OUTPUT', x: 1030, y: 355, requiredMin: 50, requiredMax: 68, holdTimeRequired: 2.5 }
};
