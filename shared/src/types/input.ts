import type { TurretKind } from '../constants/turrets';

export const BUTTON = {
  left: 1 << 0,
  right: 1 << 1,
  up: 1 << 2,
  down: 1 << 3,
  jump: 1 << 4,
  dash: 1 << 5,
  attack: 1 << 6,
  shoot: 1 << 7,
  skill1: 1 << 8,
  skill2: 1 << 9,
} as const;

export type ButtonName = keyof typeof BUTTON;

export interface InputFrame {
  seq: number;
  buttons: number;
  viewTick: number;
}

export type BuildCommand =
  | { type: 'build'; socket: number; kind: TurretKind }
  | { type: 'upgrade'; socket: number }
  | { type: 'sell'; socket: number };
