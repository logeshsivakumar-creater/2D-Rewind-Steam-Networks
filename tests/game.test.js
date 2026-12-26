import test from 'node:test';
import assert from 'node:assert/strict';
import { ObjectRewindManager } from '../src/rewind/ObjectRewindManager.js';
import { SteamPhysics } from '../src/simulation/SteamPhysics.js';

function createMockObject(id, initialOpen) {
  return {
    id,
    isOpen: initialOpen,
    x: 100,
    y: 200,
    getStateSnapshot() {
      return { x: this.x, y: this.y, isOpen: this.isOpen, rotation: this.isOpen ? 90 : 0 };
    },
    applyStateSnapshot(snap) {
      this.x = snap.x;
      this.y = snap.y;
      this.isOpen = snap.isOpen;
    }
  };
}

test('ObjectRewindManager rewinds ONLY the selected object without affecting others', () => {
  const manager = new ObjectRewindManager({ snapshotIntervalMs: 50, maxFrames: 20 });
  const valveA = createMockObject('V1', false);
  const valveB = createMockObject('V2', false);

  manager.registerObject(valveA);
  manager.registerObject(valveB);

  // Change both valves and record snapshots
  valveA.isOpen = true;
  valveB.isOpen = true;
  manager.recordStep(50);

  // Rewind ONLY valveA
  const rewound = manager.rewindObject('V1');
  assert.equal(rewound, true);
  assert.equal(valveA.isOpen, false, 'Valve A should be rewound to false');
  assert.equal(valveB.isOpen, true, 'Valve B must remain unchanged');
});

test('SteamPhysics Level 1 computes pressure and triggers critical failure on overpressure', () => {
  const physics = new SteamPhysics({ warningThreshold: 85, criticalThreshold: 95, criticalDuration: 1.0 });
  const generators = [{ currentOutput: 80 }];
  const valves = { V1: { isOpen: true }, V2: { isOpen: false } };

  let result;
  for (let i = 0; i < 20; i++) {
    result = physics.step(0.1, { mode: 'level1', generators, valves });
  }
  assert.equal(result.isWarning, true);
  assert.equal(result.isCriticalFailure, true);
});

test('SteamPhysics Level 2 respects moving blockers and relief valve', () => {
  const physics = new SteamPhysics();
  const generators = [{ currentOutput: 50 }, { currentOutput: 50 }];
  const valves = {
    V1: { isOpen: true },
    V2: { isOpen: true },
    V3: { isOpen: true },
    V4: { isOpen: true }
  };
  const blockers = {
    B1: { isBlocking: true },
    B2: { isBlocking: false }
  };

  let result;
  for (let i = 0; i < 15; i++) {
    result = physics.step(0.1, { mode: 'level2', generators, valves, blockers, regulatorActive: false });
  }
  // B1 is blocked (0), B2 is open (50), V4 relief (-25) => target 25 PSI
  assert.ok(result.currentPressure > 20 && result.currentPressure < 30);
});
