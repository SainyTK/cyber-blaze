import type { ButtonName } from '@shared/types';
import { BUTTON } from '@shared/types';
import { ACTION_INTENTS, GAME_ACTIONS, MENU_INTENTS } from '../constants/actions';
import type { GameAction, MenuIntent } from '../types';

function indexBits<Name extends string>(names: readonly Name[]): Record<Name, number> {
  const bits = {} as Record<Name, number>;
  names.forEach((name, index) => {
    bits[name] = 1 << index;
  });
  return bits;
}

export const ACTION_BIT: Record<GameAction, number> = indexBits(GAME_ACTIONS);

export const MENU_BIT: Record<MenuIntent, number> = indexBits(MENU_INTENTS);

const BUTTON_PAIRS = (Object.keys(BUTTON) as ButtonName[]).map(
  (name) => [ACTION_BIT[name], BUTTON[name]] as const,
);

const INTENT_PAIRS = ACTION_INTENTS.map((name) => [ACTION_BIT[name], MENU_BIT[name]] as const);

function translate(mask: number, pairs: readonly (readonly [number, number])[]): number {
  let result = 0;
  for (const [from, to] of pairs) {
    if (mask & from) {
      result |= to;
    }
  }
  return result;
}

export function buttonsFromActions(actions: number): number {
  return translate(actions, BUTTON_PAIRS);
}

export function menuFromActions(actions: number): number {
  return translate(actions, INTENT_PAIRS);
}

export function resolveOpposing(
  actions: number,
  first: GameAction,
  second: GameAction,
  firstRank: number,
  secondRank: number,
): number {
  const both = ACTION_BIT[first] | ACTION_BIT[second];
  if ((actions & both) !== both) {
    return actions;
  }
  return actions & ~(firstRank >= secondRank ? ACTION_BIT[second] : ACTION_BIT[first]);
}

export function axisValue(actions: number, negative: GameAction, positive: GameAction): number {
  if (actions & ACTION_BIT[positive]) {
    return 1;
  }
  return actions & ACTION_BIT[negative] ? -1 : 0;
}
