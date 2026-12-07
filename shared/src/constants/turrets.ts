import { TICK_RATE } from './game';

export const TURRET_KINDS = ['pulse', 'mortar', 'coil', 'barrier'] as const;
export type TurretKind = (typeof TURRET_KINDS)[number];
export const TURRET_MAX_LEVEL = 3;
export const TURRET_BUILD_TICKS = Math.round(1.6 * TICK_RATE);
export const TURRET_UPGRADE_TICKS = Math.round(0.9 * TICK_RATE);
export const TURRET_OFFLINE_TICKS = 8 * TICK_RATE;
export const TURRET_TURN_RATE = 0.16;
export const SCORCH_TICKS = 4 * TICK_RATE;

export interface TurretLevelDef {
  cost: number;
  damage: number;
  cooldownTicks: number;
  range: number;
  minRange: number;
  hp: number;
  projectileSpeed: number;
  splashRadius: number;
  chainCount: number;
  chainRadius: number;
  slowFactor: number;
  slowTicks: number;
  scorchDamagePerSecond: number;
  barrierHp: number;
  barrierRebootTicks: number;
  barrierThornDamage: number;
}

export interface TurretDef {
  kind: TurretKind;
  name: string;
  role: string;
  hitsAir: boolean;
  hitsGround: boolean;
  color: number;
  levels: [TurretLevelDef, TurretLevelDef, TurretLevelDef];
}

const baseLevel: TurretLevelDef = {
  cost: 0,
  damage: 0,
  cooldownTicks: 60,
  range: 0,
  minRange: 0,
  hp: 120,
  projectileSpeed: 0,
  splashRadius: 0,
  chainCount: 0,
  chainRadius: 0,
  slowFactor: 1,
  slowTicks: 0,
  scorchDamagePerSecond: 0,
  barrierHp: 0,
  barrierRebootTicks: 0,
  barrierThornDamage: 0,
};

export const TURRETS: Record<TurretKind, TurretDef> = {
  pulse: {
    kind: 'pulse',
    name: 'PULSE GUN',
    role: 'Fast single target. Hits flyers.',
    hitsAir: true,
    hitsGround: true,
    color: 0x5fe8ff,
    levels: [
      { ...baseLevel, cost: 70, damage: 7, cooldownTicks: 17, range: 118, projectileSpeed: 440 },
      {
        ...baseLevel,
        cost: 90,
        damage: 11,
        cooldownTicks: 13,
        range: 132,
        hp: 160,
        projectileSpeed: 480,
      },
      {
        ...baseLevel,
        cost: 140,
        damage: 15,
        cooldownTicks: 9,
        range: 148,
        hp: 210,
        projectileSpeed: 520,
      },
    ],
  },
  mortar: {
    kind: 'mortar',
    name: 'MORTAR',
    role: 'Slow arcing shells. Splash and scorch.',
    hitsAir: false,
    hitsGround: true,
    color: 0xffb347,
    levels: [
      {
        ...baseLevel,
        cost: 110,
        damage: 34,
        cooldownTicks: 150,
        range: 210,
        minRange: 48,
        splashRadius: 34,
        scorchDamagePerSecond: 6,
      },
      {
        ...baseLevel,
        cost: 130,
        damage: 54,
        cooldownTicks: 132,
        range: 230,
        minRange: 48,
        hp: 160,
        splashRadius: 40,
        scorchDamagePerSecond: 10,
      },
      {
        ...baseLevel,
        cost: 190,
        damage: 80,
        cooldownTicks: 112,
        range: 250,
        minRange: 48,
        hp: 210,
        splashRadius: 48,
        scorchDamagePerSecond: 16,
      },
    ],
  },
  coil: {
    kind: 'coil',
    name: 'ARC COIL',
    role: 'Chain lightning. Slows. Hits flyers.',
    hitsAir: true,
    hitsGround: true,
    color: 0xc9a6ff,
    levels: [
      {
        ...baseLevel,
        cost: 100,
        damage: 9,
        cooldownTicks: 54,
        range: 92,
        chainCount: 3,
        chainRadius: 52,
        slowFactor: 0.7,
        slowTicks: 60,
      },
      {
        ...baseLevel,
        cost: 120,
        damage: 13,
        cooldownTicks: 48,
        range: 102,
        hp: 160,
        chainCount: 4,
        chainRadius: 58,
        slowFactor: 0.65,
        slowTicks: 70,
      },
      {
        ...baseLevel,
        cost: 170,
        damage: 18,
        cooldownTicks: 42,
        range: 114,
        hp: 210,
        chainCount: 6,
        chainRadius: 64,
        slowFactor: 0.58,
        slowTicks: 80,
      },
    ],
  },
  barrier: {
    kind: 'barrier',
    name: 'BARRIER NODE',
    role: 'Energy wall across the lane. Holds the line.',
    hitsAir: false,
    hitsGround: true,
    color: 0x7dffb0,
    levels: [
      { ...baseLevel, cost: 60, range: 28, barrierHp: 200, barrierRebootTicks: 10 * TICK_RATE },
      {
        ...baseLevel,
        cost: 80,
        range: 28,
        hp: 160,
        barrierHp: 360,
        barrierRebootTicks: 8 * TICK_RATE,
      },
      {
        ...baseLevel,
        cost: 120,
        range: 28,
        hp: 210,
        barrierHp: 580,
        barrierRebootTicks: 6 * TICK_RATE,
        barrierThornDamage: 5,
      },
    ],
  },
};

export function turretTotalCost(kind: TurretKind, level: number): number {
  let total = 0;
  for (let index = 0; index < level; index += 1) {
    total += TURRETS[kind].levels[index].cost;
  }
  return total;
}
