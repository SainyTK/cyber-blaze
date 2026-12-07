import { BINDING_TARGETS, GAME_ACTIONS, TURRET_ACTIONS } from '../constants/actions';
import type { Bindings, BindingTarget, GameAction } from '../types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCodeList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((code) => typeof code === 'string' && code.length > 0);
}

export function cloneBindings(bindings: Bindings): Bindings {
  const copy = {} as Bindings;
  for (const target of BINDING_TARGETS) {
    const actions = {} as Record<GameAction, string[]>;
    for (const action of GAME_ACTIONS) {
      actions[action] = [...bindings[target][action]];
    }
    copy[target] = actions;
  }
  return copy;
}

export function isBuildLayerAction(target: BindingTarget, action: GameAction): boolean {
  return target === 'gamepad' && TURRET_ACTIONS.includes(action);
}

export function withRebind(
  bindings: Bindings,
  target: BindingTarget,
  action: GameAction,
  codes: readonly string[],
): Bindings {
  const next = cloneBindings(bindings);
  const unique = [...new Set(codes)];
  const layer = isBuildLayerAction(target, action);
  for (const other of GAME_ACTIONS) {
    if (other === action || isBuildLayerAction(target, other) !== layer) {
      continue;
    }
    next[target][other] = next[target][other].filter((code) => !unique.includes(code));
  }
  next[target][action] = unique;
  return next;
}

export function mergeStoredBindings(defaults: Bindings, stored: unknown): Bindings {
  const merged = cloneBindings(defaults);
  if (!isRecord(stored)) {
    return merged;
  }
  for (const target of BINDING_TARGETS) {
    const storedTarget = stored[target];
    if (!isRecord(storedTarget)) {
      continue;
    }
    for (const action of GAME_ACTIONS) {
      const codes = storedTarget[action];
      if (isCodeList(codes)) {
        merged[target][action] = [...new Set(codes)];
      }
    }
  }
  return merged;
}

export function collectCodes(
  bindings: Bindings,
  target: BindingTarget,
  extra: readonly string[],
): Set<string> {
  const codes = new Set<string>(extra);
  for (const action of GAME_ACTIONS) {
    for (const code of bindings[target][action]) {
      codes.add(code);
    }
  }
  return codes;
}
