export const LEVEL_1_DATA = {
  id: 1,
  name: 'Level 1: The First Pressure Circuit',
  mode: 'level1',
  requiredMin: 45,
  requiredMax: 65,
  holdTimeRequired: 2.0,
  tutorialSteps: [
    '1. Click Valve V1 (or press E) to open the main steam line.',
    '2. Watch the Pressure Gauge! If pressure goes too high, open Relief Valve V2.',
    '3. Select any Valve and hold [R] to rewind ONLY that valve\'s recent actions.',
    '4. Stabilize Output Machine between 45 - 65 PSI for 2 seconds to win!'
  ],
  generators: [
    { id: 'GEN1', x: 200, y: 360, baseOutput: 70, pulseAmplitude: 8, pulseSpeed: 0.002 }
  ],
  pipes: [
    { id: 'PIPE1', points: [{ x: 240, y: 360 }, { x: 430, y: 360 }] },
    { id: 'PIPE2', points: [{ x: 430, y: 360 }, { x: 640, y: 360 }, { x: 640, y: 240 }] },
    { id: 'PIPE3', points: [{ x: 640, y: 360 }, { x: 960, y: 360 }] }
  ],
  valves: [
    { id: 'V1', name: 'Main Valve (V1)', x: 430, y: 360, initialOpen: false },
    { id: 'V2', name: 'Relief Valve (V2)', x: 640, y: 240, initialOpen: false }
  ],
  blockers: [],
  gauges: [
    { id: 'MAIN GAUGE', x: 800, y: 260, targetMin: 45, targetMax: 65, warningAt: 85 }
  ],
  output: { id: 'OUTPUT', x: 1000, y: 360, requiredMin: 45, requiredMax: 65, holdTimeRequired: 2.0 }
};
