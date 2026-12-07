import type { BossId, BossPatternType, BossPose } from '../constants/bosses';
import type { Element } from '../constants/elements';
import type { EnemyKind } from '../constants/enemies';
import type { TurretKind } from '../constants/turrets';
import type { GameEvent, ShotKind } from './events';
import type { HeroState } from './hero';

export type MatchPhase = 'intro' | 'wave' | 'break' | 'bossWarning' | 'victory' | 'coreDown';

export const ENEMY_FLAG = {
  shieldUp: 1 << 0,
  slowed: 1 << 1,
  burning: 1 << 2,
  chilled: 1 << 3,
  shocked: 1 << 4,
  stunned: 1 << 5,
  armed: 1 << 6,
  airborne: 1 << 7,
  attacking: 1 << 8,
  windup: 1 << 9,
  blocked: 1 << 10,
  hopping: 1 << 11,
} as const;

export interface EnemyView {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  facing: 1 | -1;
  angle: number;
  hp: number;
  flags: number;
  aimX: number;
  aimY: number;
}

export type TurretStatus = 'building' | 'online' | 'upgrading' | 'offline';

export interface TurretView {
  socket: number;
  kind: TurretKind;
  level: number;
  status: TurretStatus;
  statusTicks: number;
  aim: number;
  hp: number;
  barrierHp: number;
  builder: number;
  sellTicksLeft: number;
}

export interface ShotView {
  id: number;
  kind: ShotKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  element: Element;
  slot: number;
  seq: number;
}

export type HazardShape = 'circle' | 'beam' | 'wave';

export interface HazardView {
  id: number;
  shape: HazardShape;
  pattern: BossPatternType | 'mine' | 'scorch' | 'sniper';
  x: number;
  y: number;
  radius: number;
  angle: number;
  length: number;
  windupLeft: number;
  windupTotal: number;
  activeLeft: number;
  element: Element;
}

export interface PickupView {
  id: number;
  x: number;
  y: number;
  value: number;
}

export type BossAnim =
  | 'intro'
  | 'idle'
  | 'move'
  | 'windup'
  | 'strike'
  | 'stagger'
  | 'roar'
  | 'dying';

export interface BossView {
  boss: BossId;
  x: number;
  y: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  phase: number;
  anim: BossAnim;
  animTick: number;
  pose: BossPose;
  desperation: boolean;
  siphoning: boolean;
}

export interface Snapshot {
  tick: number;
  phase: MatchPhase;
  phaseTicksLeft: number;
  wave: number;
  waveCount: number;
  crystals: number;
  coreHp: number;
  coreMaxHp: number;
  wipeTicksLeft: number;
  slowMotion: boolean;
  acks: number[];
  heroes: HeroState[];
  enemies: EnemyView[];
  turrets: TurretView[];
  shots: ShotView[];
  hazards: HazardView[];
  pickups: PickupView[];
  boss: BossView | null;
  events: GameEvent[];
}
