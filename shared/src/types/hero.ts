import type { Element } from '../constants/elements';
import type { HeroId, UpgradeRanks } from '../constants/heroes';

export const HERO_ACT = {
  idle: 0,
  run: 1,
  dash: 2,
  jump: 3,
  fall: 4,
  wallSlide: 5,
  wallJump: 6,
  attack1: 7,
  attack2: 8,
  attack3: 9,
  airSlash: 10,
  dashSlash: 11,
  skill1: 12,
  skill2: 13,
  hurt: 14,
  down: 15,
  victory: 16,
  airDash: 17,
} as const;

export type HeroAct = (typeof HERO_ACT)[keyof typeof HERO_ACT];

export interface HeroLoadout {
  heroId: HeroId;
  chip: Element;
  ranks: UpgradeRanks;
}

export interface HeroState {
  slot: number;
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  act: HeroAct;
  actTick: number;
  grounded: boolean;
  wallDir: -1 | 0 | 1;
  coyote: number;
  jumpBuffer: number;
  dashLeft: number;
  dashCooldown: number;
  dashCarry: boolean;
  airDashReady: boolean;
  wallKickLock: number;
  dropThrough: number;
  comboQueued: boolean;
  swingId: number;
  charge: number;
  shotCooldown: number;
  shotSeq: number;
  shootPose: number;
  hp: number;
  maxHp: number;
  invuln: number;
  energy: number;
  cooldown1: number;
  cooldown2: number;
  reviveProgress: number;
  downTicks: number;
  skillPhase: number;
  prevButtons: number;
}

export type HeroCue =
  | 'jump'
  | 'dash'
  | 'airDash'
  | 'wallKick'
  | 'land'
  | 'swing1'
  | 'swing2'
  | 'swing3'
  | 'airSwing'
  | 'dashSwing'
  | 'shot'
  | 'chargedShot1'
  | 'chargedShot2'
  | 'skill1'
  | 'skill2'
  | 'skillImpact'
  | 'hurt'
  | 'down'
  | 'revive'
  | 'respawn';

export type HeroShotKind = 'heroShot' | 'heroCharge1' | 'heroCharge2' | 'heroRound' | 'grenade';

export interface HeroShotIntent {
  kind: HeroShotKind;
  x: number;
  y: number;
  dir: 1 | -1;
  seq: number;
}

export interface HeroStepOutput {
  cues: HeroCue[];
  shots: HeroShotIntent[];
  skillTriggers: { index: 0 | 1; phase: number }[];
}

export interface HeroStats {
  damageDealt: number;
  damageTaken: number;
  kills: number;
  crystals: number;
  builds: number;
  revives: number;
  downs: number;
}
