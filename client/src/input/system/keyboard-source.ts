import { GAME_ACTIONS } from '../constants/actions';
import { MENU_CODES } from '../constants/default-bindings';
import type { Bindings, GameAction } from '../types';
import { collectCodes } from '../utils/bindings';
import { ACTION_BIT, axisValue, MENU_BIT, menuFromActions, resolveOpposing } from '../utils/masks';
import type { DeviceReport } from './device-board';

export type KeyboardScheme = 'keyboard1' | 'keyboard2';

export interface KeyboardSourceOptions {
  bindings(): Bindings;
  secondSchemeAssigned(): boolean;
  report(scheme: KeyboardScheme, report: DeviceReport): void;
}

const KEYBOARD_SCHEMES: readonly KeyboardScheme[] = ['keyboard1', 'keyboard2'];

function schemeCodes(bindings: Bindings, scheme: KeyboardScheme): Set<string> {
  const menu = MENU_CODES[scheme];
  return collectCodes(bindings, scheme, [...menu.confirm, ...menu.back]);
}

export class KeyboardSource {
  private readonly options: KeyboardSourceOptions;
  private readonly held = new Map<string, number>();
  private pressCount = 0;
  private codesFor: Bindings | null = null;
  private codes: Record<KeyboardScheme, Set<string>> = {
    keyboard1: new Set(),
    keyboard2: new Set(),
  };

  constructor(options: KeyboardSourceOptions) {
    this.options = options;
  }

  press(code: string): void {
    if (this.held.has(code)) {
      return;
    }
    this.pressCount += 1;
    this.held.set(code, this.pressCount);
    this.refresh();
  }

  release(code: string): void {
    if (this.held.delete(code)) {
      this.refresh();
    }
  }

  releaseAll(): void {
    this.held.clear();
    this.refresh();
  }

  uses(code: string): boolean {
    const codes = this.schemeCodeSets();
    return codes.keyboard1.has(code) || codes.keyboard2.has(code);
  }

  refresh(): void {
    for (const scheme of KEYBOARD_SCHEMES) {
      this.options.report(scheme, this.read(scheme));
    }
  }

  private schemeCodeSets(): Record<KeyboardScheme, Set<string>> {
    const bindings = this.options.bindings();
    if (this.codesFor !== bindings) {
      this.codesFor = bindings;
      this.codes = {
        keyboard1: schemeCodes(bindings, 'keyboard1'),
        keyboard2: schemeCodes(bindings, 'keyboard2'),
      };
    }
    return this.codes;
  }

  private owns(scheme: KeyboardScheme, code: string): boolean {
    const codes = this.schemeCodeSets();
    if (scheme === 'keyboard1') {
      return !(this.options.secondSchemeAssigned() && codes.keyboard2.has(code));
    }
    return this.options.secondSchemeAssigned() || !codes.keyboard1.has(code);
  }

  private newestPress(scheme: KeyboardScheme, codes: readonly string[]): number {
    let newest = 0;
    for (const code of codes) {
      const order = this.held.get(code);
      if (order !== undefined && order > newest && this.owns(scheme, code)) {
        newest = order;
      }
    }
    return newest;
  }

  private read(scheme: KeyboardScheme): DeviceReport {
    const table = this.options.bindings()[scheme];
    const order = {} as Record<GameAction, number>;
    let actions = 0;
    for (const action of GAME_ACTIONS) {
      order[action] = this.newestPress(scheme, table[action]);
      if (order[action] > 0) {
        actions |= ACTION_BIT[action];
      }
    }
    actions = resolveOpposing(actions, 'left', 'right', order.left, order.right);
    actions = resolveOpposing(actions, 'up', 'down', order.up, order.down);
    let menu = menuFromActions(actions);
    if (this.newestPress(scheme, MENU_CODES[scheme].confirm) > 0) {
      menu |= MENU_BIT.confirm;
    }
    if (this.newestPress(scheme, MENU_CODES[scheme].back) > 0) {
      menu |= MENU_BIT.back;
    }
    return {
      actions,
      menu,
      aimX: axisValue(actions, 'left', 'right'),
      aimY: axisValue(actions, 'up', 'down'),
    };
  }
}
