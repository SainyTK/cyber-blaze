import { GAME_ACTIONS, GAMEPAD_DEVICES, TURRET_ACTIONS } from '../constants/actions';
import { MENU_CODES } from '../constants/default-bindings';
import { CAPTURE_AXIS_THRESHOLD, STICK_DEADZONE, STICK_RELEASE } from '../constants/tuning';
import { readGamepads } from '../services/gamepads';
import type { GameAction, InputDeviceId } from '../types';
import type { GamepadCode } from '../utils/gamepad-code';
import { activeGamepadCodes, parseGamepadCode, readGamepadCode } from '../utils/gamepad-code';
import { engages } from '../utils/hysteresis';
import { ACTION_BIT, MENU_BIT, menuFromActions, resolveOpposing } from '../utils/masks';
import type { DeviceReport } from './device-board';
import { IDLE_REPORT } from './device-board';

export interface GamepadSourceOptions {
  bindings(): Record<GameAction, string[]>;
  report(device: InputDeviceId, report: DeviceReport): void;
  onButtonPress(): void;
}

interface PadState {
  engaged: Map<string, boolean>;
  turretsDown: number;
  turretsArmed: number;
  buttonDown: boolean;
}

const TURRET_BITS = TURRET_ACTIONS.reduce((bits, action) => bits | ACTION_BIT[action], 0);

export class GamepadSource {
  private readonly options: GamepadSourceOptions;
  private readonly pads = new Map<InputDeviceId, PadState>();
  private readonly parsed = new Map<string, GamepadCode | null>();

  constructor(options: GamepadSourceOptions) {
    this.options = options;
  }

  poll(): InputDeviceId[] {
    const connected: InputDeviceId[] = [];
    const snapshot = readGamepads();
    GAMEPAD_DEVICES.forEach((device, slot) => {
      const pad = snapshot[slot];
      if (!pad?.connected) {
        if (this.pads.delete(device)) {
          this.options.report(device, IDLE_REPORT);
        }
        return;
      }
      connected.push(device);
      let state = this.pads.get(device);
      if (!state) {
        state = { engaged: new Map(), turretsDown: 0, turretsArmed: 0, buttonDown: false };
        this.pads.set(device, state);
      }
      const buttonDown = pad.buttons.some((button) => button.pressed);
      if (buttonDown && !state.buttonDown) {
        this.options.onButtonPress();
      }
      state.buttonDown = buttonDown;
      this.options.report(device, this.read(pad, state));
    });
    return connected;
  }

  activeCodes(): string[] {
    const codes = new Set<string>();
    readGamepads().forEach((pad) => {
      if (pad?.connected) {
        for (const code of activeGamepadCodes(pad, CAPTURE_AXIS_THRESHOLD)) {
          codes.add(code);
        }
      }
    });
    return [...codes];
  }

  private parse(code: string): GamepadCode | null {
    let parsed = this.parsed.get(code);
    if (parsed === undefined) {
      parsed = parseGamepadCode(code);
      this.parsed.set(code, parsed);
    }
    return parsed;
  }

  private strength(pad: Gamepad, state: PadState, codes: readonly string[]): number {
    let strongest = 0;
    for (const code of codes) {
      const parsed = this.parse(code);
      if (!parsed) {
        continue;
      }
      const value = readGamepadCode(pad, parsed);
      const engaged = engages(
        state.engaged.get(code) === true,
        value,
        STICK_DEADZONE,
        STICK_RELEASE,
      );
      state.engaged.set(code, engaged);
      if (engaged && value > strongest) {
        strongest = value;
      }
    }
    return strongest;
  }

  private read(pad: Gamepad, state: PadState): DeviceReport {
    const table = this.options.bindings();
    const strength = {} as Record<GameAction, number>;
    let actions = 0;
    for (const action of GAME_ACTIONS) {
      strength[action] = this.strength(pad, state, table[action]);
      if (strength[action] > 0) {
        actions |= ACTION_BIT[action];
      }
    }
    const turretsDown = actions & TURRET_BITS;
    const turretsPressed = turretsDown & ~state.turretsDown;
    const buildHeld = (actions & ACTION_BIT.build) !== 0;
    state.turretsArmed = (state.turretsArmed & turretsDown) | (buildHeld ? turretsPressed : 0);
    state.turretsDown = turretsDown;
    actions = (actions & ~TURRET_BITS) | state.turretsArmed;
    actions = resolveOpposing(actions, 'left', 'right', strength.left, strength.right);
    actions = resolveOpposing(actions, 'up', 'down', strength.up, strength.down);
    let menu = menuFromActions(actions);
    if (this.strength(pad, state, MENU_CODES.gamepad.confirm) > 0) {
      menu |= MENU_BIT.confirm;
    }
    if (this.strength(pad, state, MENU_CODES.gamepad.back) > 0) {
      menu |= MENU_BIT.back;
    }
    return {
      actions,
      menu,
      aimX: this.axis(actions, strength, 'left', 'right'),
      aimY: this.axis(actions, strength, 'up', 'down'),
    };
  }

  private axis(
    actions: number,
    strength: Record<GameAction, number>,
    negative: GameAction,
    positive: GameAction,
  ): number {
    if (actions & ACTION_BIT[positive]) {
      return strength[positive];
    }
    return actions & ACTION_BIT[negative] ? -strength[negative] : 0;
  }
}
