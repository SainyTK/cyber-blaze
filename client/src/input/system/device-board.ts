import { DIRECTION_INTENTS, MENU_INTENTS } from '../constants/actions';
import { REPEAT_DELAY_MS, REPEAT_INTERVAL_MS } from '../constants/tuning';
import type { InputDeviceId, InputSample } from '../types';
import { ACTION_BIT, buttonsFromActions, MENU_BIT } from '../utils/masks';
import type { IntentQueues } from './intent-queues';

export interface DeviceReport {
  actions: number;
  menu: number;
  aimX: number;
  aimY: number;
}

interface DeviceRecord extends DeviceReport {
  pressed: number;
  latched: number;
  stale: number;
  repeatAt: number[];
}

export const IDLE_REPORT: DeviceReport = { actions: 0, menu: 0, aimX: 0, aimY: 0 };

const JOIN_MENU_BITS = MENU_BIT.confirm | MENU_BIT.pause;

export class DeviceBoard {
  muted = false;
  private readonly records = new Map<InputDeviceId, DeviceRecord>();
  private readonly queues: IntentQueues;
  private readonly onJoinPress: (device: InputDeviceId) => void;

  constructor(queues: IntentQueues, onJoinPress: (device: InputDeviceId) => void) {
    this.queues = queues;
    this.onJoinPress = onJoinPress;
  }

  report(device: InputDeviceId, report: DeviceReport, now: number): void {
    const record = this.recordOf(device);
    const risingActions = report.actions & ~record.actions;
    const risingMenu = report.menu & ~record.menu;
    record.pressed |= risingActions;
    record.stale &= report.actions;
    record.actions = report.actions;
    record.menu = report.menu;
    record.aimX = report.aimX;
    record.aimY = report.aimY;
    DIRECTION_INTENTS.forEach((intent, index) => {
      if ((report.menu & MENU_BIT[intent]) === 0) {
        record.repeatAt[index] = 0;
      } else if (risingMenu & MENU_BIT[intent]) {
        record.repeatAt[index] = this.muted ? 0 : now + REPEAT_DELAY_MS;
      }
    });
    if (this.muted) {
      return;
    }
    for (const intent of MENU_INTENTS) {
      if (risingMenu & MENU_BIT[intent]) {
        this.queues.push(device, intent);
      }
    }
    if ((risingMenu & JOIN_MENU_BITS) !== 0 || (risingActions & ACTION_BIT.jump) !== 0) {
      this.onJoinPress(device);
    }
  }

  tick(now: number): void {
    for (const [device, record] of this.records) {
      record.latched = record.pressed;
      record.pressed = 0;
      DIRECTION_INTENTS.forEach((intent, index) => {
        const due = record.repeatAt[index];
        if (due === 0 || now < due) {
          return;
        }
        const next = due + REPEAT_INTERVAL_MS;
        record.repeatAt[index] = next > now ? next : now + REPEAT_INTERVAL_MS;
        if (!this.muted) {
          this.queues.push(device, intent);
        }
      });
    }
  }

  sample(device: InputDeviceId | null, gameplayEnabled: boolean): InputSample {
    const record = device ? this.records.get(device) : undefined;
    if (!record) {
      return { buttons: 0, buildHeld: false, aimX: 0, aimY: 0 };
    }
    const live = gameplayEnabled ? (record.actions | record.latched) & ~record.stale : 0;
    return {
      buttons: buttonsFromActions(live),
      buildHeld: (live & ACTION_BIT.build) !== 0,
      aimX: record.aimX,
      aimY: record.aimY,
    };
  }

  rebase(device: InputDeviceId, report: DeviceReport): void {
    const record = this.recordOf(device);
    record.actions = report.actions;
    record.menu = report.menu;
    record.aimX = report.aimX;
    record.aimY = report.aimY;
    record.stale = report.actions;
    record.pressed = 0;
    record.latched = 0;
  }

  ignoreHeldActions(): void {
    for (const record of this.records.values()) {
      record.stale = record.actions;
      record.pressed = 0;
      record.latched = 0;
    }
  }

  private recordOf(device: InputDeviceId): DeviceRecord {
    let record = this.records.get(device);
    if (!record) {
      record = {
        ...IDLE_REPORT,
        pressed: 0,
        latched: 0,
        stale: 0,
        repeatAt: DIRECTION_INTENTS.map(() => 0),
      };
      this.records.set(device, record);
    }
    return record;
  }
}
