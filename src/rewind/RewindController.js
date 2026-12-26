import { REWIND_CONFIG } from '../config/gameConfig.js';
import { EventBus } from '../core/EventBus.js';

export class RewindController {
  constructor(scene, rewindManager) {
    this.scene = scene;
    this.rewindManager = rewindManager;
    this.selectedObject = null;
    this.isRewinding = false;
    this.uiRewindHeld = false;
    this.rewindTimerMs = 0;

    this.keyR = scene.input.keyboard.addKey('R');
    this.keyE = scene.input.keyboard.addKey('E');
  }

  setSelectedObject(obj) {
    if (this.selectedObject && this.selectedObject !== obj) {
      this.selectedObject.setSelected(false);
      this.selectedObject.setRewinding(false);
    }
    this.selectedObject = obj;
    if (this.selectedObject) {
      this.selectedObject.setSelected(true);
    }
    EventBus.emit('selection-changed', this.selectedObject);
  }

  setUIRewindHeld(held) {
    this.uiRewindHeld = held;
  }

  update(dtMs) {
    if (!this.selectedObject) return null;

    const wantRewind = this.keyR.isDown || this.uiRewindHeld;

    if (wantRewind) {
      this.rewindTimerMs += dtMs;
      if (!this.isRewinding) {
        this.isRewinding = true;
        this.selectedObject.setRewinding(true);
        EventBus.emit('rewind-started', this.selectedObject);
      }

      if (this.rewindTimerMs >= REWIND_CONFIG.rewindStepMs) {
        this.rewindTimerMs = 0;
        const rewound = this.rewindManager.rewindObject(this.selectedObject.id);
        if (rewound) {
          EventBus.emit('rewind-step', this.selectedObject);
        }
      }
      return this.selectedObject.id;
    } else if (this.isRewinding) {
      this.isRewinding = false;
      this.rewindTimerMs = 0;
      this.selectedObject.setRewinding(false);
      EventBus.emit('rewind-stopped', this.selectedObject);
    }

    return null;
  }
}
