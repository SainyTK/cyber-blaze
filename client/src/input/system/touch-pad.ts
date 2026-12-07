import type { ReadonlySignal } from '@preact/signals';
import { signal } from '@preact/signals';
import {
  STICK_DEADZONE,
  STICK_RELEASE,
  TOUCH_VERTICAL_ENGAGE,
  TOUCH_VERTICAL_RELEASE,
} from '../constants/tuning';
import type { GameAction } from '../types';
import { engages } from '../utils/hysteresis';
import { ACTION_BIT, menuFromActions } from '../utils/masks';
import type { TouchStickPosition } from '../utils/touch-stick';
import type { DeviceReport } from './device-board';

export class TouchPad {
  private readonly heldActions = signal(0);
  private readonly stickPosition = signal<TouchStickPosition | null>(null);
  private readonly report: (report: DeviceReport) => void;
  private directions = 0;

  constructor(report: (report: DeviceReport) => void) {
    this.report = report;
  }

  get held(): ReadonlySignal<number> {
    return this.heldActions;
  }

  get stick(): ReadonlySignal<TouchStickPosition | null> {
    return this.stickPosition;
  }

  isHeld(action: GameAction): boolean {
    return (this.heldActions.value & ACTION_BIT[action]) !== 0;
  }

  press(action: GameAction): void {
    this.heldActions.value |= ACTION_BIT[action];
    this.publish();
  }

  release(action: GameAction): void {
    this.heldActions.value &= ~ACTION_BIT[action];
    this.publish();
  }

  moveStick(position: TouchStickPosition | null): void {
    this.stickPosition.value = position;
    this.publish();
  }

  releaseAll(): void {
    this.heldActions.value = 0;
    this.stickPosition.value = null;
    this.publish();
  }

  private direction(action: GameAction, value: number, engage: number, release: number): number {
    const wasEngaged = (this.directions & ACTION_BIT[action]) !== 0;
    return engages(wasEngaged, value, engage, release) ? ACTION_BIT[action] : 0;
  }

  private publish(): void {
    const stick = this.stickPosition.peek();
    const x = stick?.x ?? 0;
    const y = stick?.y ?? 0;
    this.directions =
      this.direction('left', -x, STICK_DEADZONE, STICK_RELEASE) |
      this.direction('right', x, STICK_DEADZONE, STICK_RELEASE) |
      this.direction('up', -y, TOUCH_VERTICAL_ENGAGE, TOUCH_VERTICAL_RELEASE) |
      this.direction('down', y, TOUCH_VERTICAL_ENGAGE, TOUCH_VERTICAL_RELEASE);
    const actions = this.heldActions.peek() | this.directions;
    this.report({
      actions,
      menu: menuFromActions(actions),
      aimX: Math.abs(x) >= STICK_DEADZONE ? x : 0,
      aimY: Math.abs(y) >= STICK_DEADZONE ? y : 0,
    });
  }
}
