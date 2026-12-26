export class SteamPhysics {
  constructor(config = {}) {
    this.warningThreshold = config.warningThreshold ?? 85;
    this.criticalThreshold = config.criticalThreshold ?? 105;
    this.criticalDuration = config.criticalDuration ?? 1.5;
    this.criticalTimer = 0;
    this.isWarning = false;
    this.isCriticalFailure = false;
    this.currentPressure = 0;
    this.nodePressures = {};
  }

  /**
   * Simulates one step of the steam network.
   * @param {number} dtSeconds
   * @param {Object} networkState
   * @returns {Object} simulation result
   */
  step(dtSeconds, networkState) {
    const {
      generators = [],
      valves = {},
      blockers = {},
      regulatorActive = false,
      mode = 'level1'
    } = networkState;

    let targetPressure = 0;

    if (mode === 'level1') {
      // Level 1: 1 Generator -> Valve A (main) & Valve B (vent/bypass) -> Output
      const genOut = generators[0]?.currentOutput ?? 0;
      const vA = valves['V1']?.isOpen ? 1 : 0;
      const vB = valves['V2']?.isOpen ? 1 : 0;

      // If V1 is open, steam flows to output. If V2 (relief valve) is also open, it vents excess pressure.
      if (vA === 1) {
        targetPressure = vB === 1 ? genOut * 0.72 : genOut * 1.35;
      } else {
        // Closed main valve builds backpressure in generator pipe
        targetPressure = 0;
      }
      this.nodePressures['GEN1'] = vA === 0 ? genOut * 1.45 : genOut;
      this.nodePressures['PIPE1'] = this.nodePressures['GEN1'];
      this.nodePressures['PIPE2'] = vA === 1 ? targetPressure : 0;
      this.nodePressures['PIPE3'] = targetPressure;
    } else {
      // Level 2: 2 Generators, 4 Valves (V1..V4), 2 Moving Blockers (B1, B2), 1 Pressure Regulator
      const gen1 = generators[0]?.currentOutput ?? 0;
      const gen2 = generators[1]?.currentOutput ?? 0;

      const v1 = valves['V1']?.isOpen ? 1 : 0;
      const v2 = valves['V2']?.isOpen ? 1 : 0;
      const v3 = valves['V3']?.isOpen ? 1 : 0;
      const v4 = valves['V4']?.isOpen ? 1 : 0; // Relief / regulator bypass

      const b1Blocked = blockers['B1']?.isBlocking ? 0 : 1;
      const b2Blocked = blockers['B2']?.isBlocking ? 0 : 1;

      const branch1 = gen1 * v1 * b1Blocked;
      const branch2 = gen2 * v2 * b2Blocked;
      const combined = (branch1 + branch2) * (v3 ? 1.0 : 0.35);

      // Relief valve V4 vents 25 PSI when open; regulator smooths spikes
      const relief = v4 ? 25 : 0;
      targetPressure = Math.max(0, combined - relief);
      if (regulatorActive && targetPressure > 75) {
        targetPressure = 75 + (targetPressure - 75) * 0.4;
      }

      this.nodePressures['GEN1'] = gen1;
      this.nodePressures['GEN2'] = gen2;
      this.nodePressures['BRANCH1'] = branch1;
      this.nodePressures['BRANCH2'] = branch2;
      this.nodePressures['OUT'] = targetPressure;
    }

    // Smooth pressure transition
    const lerpFactor = Math.min(1, dtSeconds * 3.5);
    this.currentPressure += (targetPressure - this.currentPressure) * lerpFactor;

    const maxSystemPressure = Math.max(this.currentPressure, this.nodePressures['GEN1'] || 0);
    this.isWarning = maxSystemPressure >= this.warningThreshold;

    if (maxSystemPressure >= this.criticalThreshold) {
      this.criticalTimer += dtSeconds;
      if (this.criticalTimer >= this.criticalDuration) {
        this.isCriticalFailure = true;
      }
    } else {
      this.criticalTimer = Math.max(0, this.criticalTimer - dtSeconds * 0.5);
    }

    return {
      currentPressure: this.currentPressure,
      isWarning: this.isWarning,
      isCriticalFailure: this.isCriticalFailure,
      criticalRatio: Math.min(1, this.criticalTimer / this.criticalDuration)
    };
  }
}
