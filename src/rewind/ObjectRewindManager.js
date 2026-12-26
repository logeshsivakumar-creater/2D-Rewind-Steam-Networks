import { REWIND_CONFIG } from '../config/gameConfig.js';

export class ObjectRewindManager {
  constructor(config = {}) {
    this.maxFrames = config.maxFrames ?? REWIND_CONFIG.maxHistoryFrames;
    this.snapshotIntervalMs = config.snapshotIntervalMs ?? REWIND_CONFIG.snapshotIntervalMs;
    this.objects = new Map();
    this.histories = new Map();
    this.accumulatorMs = 0;
  }

  registerObject(obj) {
    this.objects.set(obj.id, obj);
    this.histories.set(obj.id, [obj.getStateSnapshot()]);
  }

  unregisterAll() {
    this.objects.clear();
    this.histories.clear();
    this.accumulatorMs = 0;
  }

  /**
   * Records a snapshot for every registered object that is NOT currently rewinding.
   */
  recordStep(dtMs, activeRewindId = null) {
    this.accumulatorMs += dtMs;
    if (this.accumulatorMs < this.snapshotIntervalMs) return;
    this.accumulatorMs -= this.snapshotIntervalMs;

    for (const [id, obj] of this.objects.entries()) {
      if (id === activeRewindId) continue; // Do not record while rewinding this object
      const buffer = this.histories.get(id);
      if (!buffer) continue;
      buffer.push(obj.getStateSnapshot());
      if (buffer.length > this.maxFrames) {
        buffer.shift();
      }
    }
  }

  /**
   * Rewinds ONLY the specified object by one recorded snapshot.
   * All other objects remain completely unaffected.
   */
  rewindObject(objectId) {
    const obj = this.objects.get(objectId);
    const buffer = this.histories.get(objectId);
    if (!obj || !buffer || buffer.length <= 1) {
      return false;
    }

    // Pop the latest state and apply the previous one
    buffer.pop();
    const prevSnapshot = buffer[buffer.length - 1];
    obj.applyStateSnapshot(prevSnapshot);
    return true;
  }

  getHistoryCount(objectId) {
    const buffer = this.histories.get(objectId);
    return buffer ? Math.max(0, buffer.length - 1) : 0;
  }

  getHistoryRatio(objectId) {
    return Math.min(1, this.getHistoryCount(objectId) / this.maxFrames);
  }
}
