import type { BindingTarget, GameAction, InputDeviceId, MenuIntent } from '../types';

export const GAME_ACTIONS: readonly GameAction[] = [
  'left',
  'right',
  'up',
  'down',
  'jump',
  'dash',
  'attack',
  'shoot',
  'skill1',
  'skill2',
  'build',
  'turret1',
  'turret2',
  'turret3',
  'turret4',
  'pause',
];

export const MENU_INTENTS: readonly MenuIntent[] = [
  'up',
  'down',
  'left',
  'right',
  'confirm',
  'back',
  'pause',
  'turret1',
  'turret2',
  'turret3',
  'turret4',
];

export const DIRECTION_INTENTS: readonly MenuIntent[] = ['up', 'down', 'left', 'right'];

export const ACTION_INTENTS: readonly (GameAction & MenuIntent)[] = [
  'up',
  'down',
  'left',
  'right',
  'pause',
  'turret1',
  'turret2',
  'turret3',
  'turret4',
];

export const TURRET_ACTIONS: readonly GameAction[] = ['turret1', 'turret2', 'turret3', 'turret4'];

export const BINDING_TARGETS: readonly BindingTarget[] = ['keyboard1', 'keyboard2', 'gamepad'];

export const GAMEPAD_DEVICES: readonly InputDeviceId[] = [
  'gamepad0',
  'gamepad1',
  'gamepad2',
  'gamepad3',
];

export const LOCAL_PLAYER_COUNT = 4;

export const ACTION_LABELS: Record<GameAction, string> = {
  left: 'MOVE LEFT',
  right: 'MOVE RIGHT',
  up: 'UP',
  down: 'DOWN',
  jump: 'JUMP',
  dash: 'DASH',
  attack: 'ATTACK',
  shoot: 'SHOOT',
  skill1: 'SKILL 1',
  skill2: 'SKILL 2',
  build: 'BUILD',
  turret1: 'TURRET 1',
  turret2: 'TURRET 2',
  turret3: 'TURRET 3',
  turret4: 'TURRET 4',
  pause: 'PAUSE',
};

export const TARGET_LABELS: Record<BindingTarget, string> = {
  keyboard1: 'KEYBOARD 1',
  keyboard2: 'KEYBOARD 2',
  gamepad: 'GAMEPAD',
};
