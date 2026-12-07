import type { StageId } from '../types/stage';
import type { ChipElement } from './elements';
import type { EnemyKind } from './enemies';

export const BOSS_IDS = [
  'sandsaw',
  'dustmaw',
  'rimehound',
  'glacis',
  'sluicer',
  'undertow',
  'gantryHawk',
  'zenith',
  'mulcher',
  'thornmother',
  'crucibleKnight',
  'magistrate',
] as const;
export type BossId = (typeof BOSS_IDS)[number];

export const BOSS_PHASE_COUNT = 3;
export const BOSS_PHASE_SHIFT_TICKS = 100;
export const BOSS_STAGGER_TICKS = 70;
export const BOSS_DEATH_TICKS = 200;
export const BOSS_SCALING = {
  hpPerExtraPlayer: 0.6,
  restFactorPerExtraPlayer: 0.1,
  hpPerStage: 0.24,
} as const;

export type BossPose = 'a' | 'b';

export type BossPattern =
  | {
      type: 'slam';
      pose: BossPose;
      windupTicks: number;
      radius: number;
      damage: number;
      repeats: number;
      shockwaveSpeed: number;
    }
  | {
      type: 'barrage';
      pose: BossPose;
      windupTicks: number;
      count: number;
      radius: number;
      damage: number;
      target: 'heroes' | 'turrets' | 'lane';
      intervalTicks: number;
    }
  | {
      type: 'beam';
      pose: BossPose;
      windupTicks: number;
      activeTicks: number;
      width: number;
      damage: number;
      target: 'hero' | 'core' | 'turret';
      sweepDegrees: number;
    }
  | {
      type: 'charge';
      pose: BossPose;
      windupTicks: number;
      speed: number;
      damage: number;
    }
  | {
      type: 'summon';
      pose: BossPose;
      windupTicks: number;
      kind: EnemyKind;
      count: number;
    }
  | {
      type: 'coreSiphon';
      pose: BossPose;
      windupTicks: number;
      channelTicks: number;
      damagePerSecond: number;
      breakDamage: number;
    }
  | {
      type: 'jam';
      pose: BossPose;
      windupTicks: number;
      count: number;
      offlineTicks: number;
    }
  | {
      type: 'orbs';
      pose: BossPose;
      windupTicks: number;
      count: number;
      speed: number;
      damage: number;
      homing: number;
      intervalTicks: number;
    }
  | {
      type: 'shockwave';
      pose: BossPose;
      windupTicks: number;
      speed: number;
      damage: number;
      height: number;
      waves: number;
    }
  | {
      type: 'leap';
      pose: BossPose;
      windupTicks: number;
      radius: number;
      damage: number;
    };

export type BossPatternType = BossPattern['type'];

export interface BossDef {
  id: BossId;
  name: string;
  epithet: string;
  stage: StageId;
  isMidBoss: boolean;
  hp: number;
  weakness: ChipElement;
  halfWidth: number;
  height: number;
  hover: number;
  moveSpeed: number;
  roamRadius: number;
  contactDamage: number;
  restTicks: number;
  bounty: number;
  accent: number;
  eyeColor: number;
  phases: [BossPattern[], BossPattern[], BossPattern[]];
  desperation: BossPattern[];
}

const slam = (
  pose: BossPose,
  windupTicks: number,
  radius: number,
  damage: number,
  repeats = 1,
  shockwaveSpeed = 0,
): BossPattern => ({ type: 'slam', pose, windupTicks, radius, damage, repeats, shockwaveSpeed });

const barrage = (
  pose: BossPose,
  windupTicks: number,
  count: number,
  radius: number,
  damage: number,
  target: 'heroes' | 'turrets' | 'lane',
  intervalTicks = 10,
): BossPattern => ({
  type: 'barrage',
  pose,
  windupTicks,
  count,
  radius,
  damage,
  target,
  intervalTicks,
});

const beam = (
  pose: BossPose,
  windupTicks: number,
  activeTicks: number,
  width: number,
  damage: number,
  target: 'hero' | 'core' | 'turret',
  sweepDegrees = 0,
): BossPattern => ({
  type: 'beam',
  pose,
  windupTicks,
  activeTicks,
  width,
  damage,
  target,
  sweepDegrees,
});

const charge = (
  pose: BossPose,
  windupTicks: number,
  speed: number,
  damage: number,
): BossPattern => ({
  type: 'charge',
  pose,
  windupTicks,
  speed,
  damage,
});

const summon = (
  pose: BossPose,
  windupTicks: number,
  kind: EnemyKind,
  count: number,
): BossPattern => ({
  type: 'summon',
  pose,
  windupTicks,
  kind,
  count,
});

const coreSiphon = (
  pose: BossPose,
  windupTicks: number,
  channelTicks: number,
  damagePerSecond: number,
  breakDamage: number,
): BossPattern => ({
  type: 'coreSiphon',
  pose,
  windupTicks,
  channelTicks,
  damagePerSecond,
  breakDamage,
});

const jam = (
  pose: BossPose,
  windupTicks: number,
  count: number,
  offlineTicks: number,
): BossPattern => ({
  type: 'jam',
  pose,
  windupTicks,
  count,
  offlineTicks,
});

const orbs = (
  pose: BossPose,
  windupTicks: number,
  count: number,
  speed: number,
  damage: number,
  homing = 0.03,
  intervalTicks = 14,
): BossPattern => ({
  type: 'orbs',
  pose,
  windupTicks,
  count,
  speed,
  damage,
  homing,
  intervalTicks,
});

const shockwave = (
  pose: BossPose,
  windupTicks: number,
  speed: number,
  damage: number,
  height = 18,
  waves = 1,
): BossPattern => ({ type: 'shockwave', pose, windupTicks, speed, damage, height, waves });

const leap = (
  pose: BossPose,
  windupTicks: number,
  radius: number,
  damage: number,
): BossPattern => ({
  type: 'leap',
  pose,
  windupTicks,
  radius,
  damage,
});

export const BOSSES: Record<BossId, BossDef> = {
  sandsaw: {
    id: 'sandsaw',
    name: 'SANDSAW',
    epithet: 'Burrowing ripper',
    stage: 'meridian',
    isMidBoss: true,
    hp: 1500,
    weakness: 'ice',
    halfWidth: 30,
    height: 44,
    hover: 0,
    moveSpeed: 0.7,
    roamRadius: 150,
    contactDamage: 12,
    restTicks: 80,
    bounty: 120,
    accent: 0xffa23a,
    eyeColor: 0xff5a1f,
    phases: [
      [charge('a', 50, 3.6, 16), slam('b', 44, 40, 14)],
      [charge('a', 44, 4.2, 18), slam('b', 40, 44, 16, 2), summon('b', 40, 'whirr', 4)],
      [charge('a', 36, 4.8, 20), shockwave('b', 40, 2.6, 14), slam('b', 34, 46, 18, 2)],
    ],
    desperation: [
      charge('a', 30, 5.2, 20),
      charge('a', 24, 5.2, 20),
      slam('b', 30, 56, 20, 1, 2.4),
    ],
  },
  dustmaw: {
    id: 'dustmaw',
    name: 'DUSTMAW',
    epithet: 'Siege walker of the buried city',
    stage: 'meridian',
    isMidBoss: false,
    hp: 3600,
    weakness: 'ice',
    halfWidth: 46,
    height: 84,
    hover: 0,
    moveSpeed: 0.4,
    roamRadius: 120,
    contactDamage: 16,
    restTicks: 90,
    bounty: 300,
    accent: 0xffb347,
    eyeColor: 0xff3b30,
    phases: [
      [slam('a', 56, 48, 18), barrage('b', 50, 4, 30, 14, 'heroes'), jam('b', 60, 1, 420)],
      [
        slam('a', 48, 52, 20, 2),
        barrage('b', 46, 6, 30, 15, 'turrets'),
        coreSiphon('b', 60, 300, 2.4, 260),
        shockwave('a', 46, 2.4, 14),
      ],
      [
        slam('a', 40, 56, 22, 2, 2.2),
        barrage('b', 40, 8, 32, 16, 'heroes', 8),
        coreSiphon('b', 50, 300, 3.2, 320),
        summon('a', 40, 'dreg', 5),
        jam('b', 50, 2, 480),
      ],
    ],
    desperation: [barrage('b', 50, 14, 32, 16, 'lane', 6), slam('a', 44, 70, 24, 3, 2.6)],
  },
  rimehound: {
    id: 'rimehound',
    name: 'RIMEHOUND',
    epithet: 'Cryo tracker',
    stage: 'tern',
    isMidBoss: true,
    hp: 1850,
    weakness: 'fire',
    halfWidth: 30,
    height: 40,
    hover: 0,
    moveSpeed: 1.1,
    roamRadius: 190,
    contactDamage: 13,
    restTicks: 70,
    bounty: 140,
    accent: 0x8fe6ff,
    eyeColor: 0x35e0ff,
    phases: [
      [leap('a', 40, 42, 16), orbs('b', 40, 3, 2, 10)],
      [leap('a', 34, 46, 17), charge('a', 40, 4.4, 17), orbs('b', 36, 5, 2.2, 10)],
      [leap('a', 28, 48, 18), charge('a', 34, 5, 18), beam('b', 46, 50, 12, 16, 'hero', 30)],
    ],
    desperation: [leap('a', 24, 50, 18), leap('a', 20, 50, 18), orbs('b', 30, 8, 2.4, 11, 0.04, 8)],
  },
  glacis: {
    id: 'glacis',
    name: 'GLACIS',
    epithet: 'Warden of Tern Station',
    stage: 'tern',
    isMidBoss: false,
    hp: 4450,
    weakness: 'fire',
    halfWidth: 40,
    height: 92,
    hover: 0,
    moveSpeed: 0.38,
    roamRadius: 110,
    contactDamage: 17,
    restTicks: 86,
    bounty: 340,
    accent: 0x9fd8ff,
    eyeColor: 0x6affff,
    phases: [
      [beam('a', 60, 60, 14, 18, 'hero'), slam('b', 54, 50, 19), orbs('a', 50, 4, 1.8, 12)],
      [
        beam('a', 52, 70, 14, 18, 'turret', 24),
        slam('b', 46, 54, 20, 2),
        coreSiphon('a', 60, 300, 2.8, 300),
        shockwave('b', 46, 2.6, 15, 18, 2),
      ],
      [
        beam('a', 44, 80, 16, 20, 'hero', 50),
        barrage('b', 44, 8, 30, 16, 'heroes', 9),
        coreSiphon('a', 50, 320, 3.4, 360),
        jam('b', 50, 2, 480),
        summon('b', 44, 'bulwark', 2),
      ],
    ],
    desperation: [beam('a', 50, 150, 18, 20, 'hero', 150), shockwave('b', 40, 3, 16, 20, 3)],
  },
  sluicer: {
    id: 'sluicer',
    name: 'SLUICER',
    epithet: 'Reservoir lurker',
    stage: 'deepwell',
    isMidBoss: true,
    hp: 2300,
    weakness: 'thunder',
    halfWidth: 26,
    height: 64,
    hover: 0,
    moveSpeed: 0.5,
    roamRadius: 130,
    contactDamage: 13,
    restTicks: 74,
    bounty: 160,
    accent: 0x4dffc3,
    eyeColor: 0x4dffc3,
    phases: [
      [orbs('a', 44, 4, 2.2, 11), slam('b', 46, 42, 16)],
      [orbs('a', 38, 6, 2.4, 11), beam('b', 50, 50, 12, 16, 'hero', 20), slam('b', 40, 46, 17)],
      [
        orbs('a', 32, 8, 2.6, 12, 0.04, 9),
        beam('b', 44, 70, 14, 17, 'hero', 60),
        summon('a', 40, 'tick', 5),
      ],
    ],
    desperation: [beam('b', 40, 110, 14, 18, 'hero', 120), orbs('a', 30, 10, 2.8, 12, 0.045, 7)],
  },
  undertow: {
    id: 'undertow',
    name: 'UNDERTOW',
    epithet: 'Pump hydra of Deepwell Seven',
    stage: 'deepwell',
    isMidBoss: false,
    hp: 5500,
    weakness: 'thunder',
    halfWidth: 48,
    height: 96,
    hover: 0,
    moveSpeed: 0.3,
    roamRadius: 90,
    contactDamage: 18,
    restTicks: 82,
    bounty: 380,
    accent: 0x35ffd0,
    eyeColor: 0x9dff6a,
    phases: [
      [slam('a', 52, 46, 19, 2), orbs('b', 48, 5, 2, 12), jam('b', 60, 2, 420)],
      [
        slam('a', 46, 50, 20, 3),
        barrage('b', 46, 7, 30, 16, 'turrets', 9),
        coreSiphon('b', 56, 320, 3, 340),
        shockwave('a', 44, 2.6, 15, 18, 2),
      ],
      [
        slam('a', 38, 54, 22, 3, 2.2),
        orbs('b', 40, 9, 2.4, 13, 0.04, 9),
        coreSiphon('b', 48, 340, 3.8, 400),
        summon('a', 40, 'whirr', 8),
        beam('b', 46, 80, 16, 20, 'hero', 70),
      ],
    ],
    desperation: [slam('a', 36, 60, 22, 5, 2.6), beam('b', 44, 140, 18, 20, 'hero', 160)],
  },
  gantryHawk: {
    id: 'gantryHawk',
    name: 'GANTRY HAWK',
    epithet: 'Tether raptor',
    stage: 'skyhook',
    isMidBoss: true,
    hp: 2850,
    weakness: 'ice',
    halfWidth: 34,
    height: 38,
    hover: 74,
    moveSpeed: 1.4,
    roamRadius: 220,
    contactDamage: 14,
    restTicks: 66,
    bounty: 180,
    accent: 0xffd27a,
    eyeColor: 0xffc23a,
    phases: [
      [barrage('a', 40, 4, 28, 14, 'heroes'), charge('b', 44, 4.6, 17)],
      [barrage('a', 36, 6, 28, 15, 'turrets'), charge('b', 38, 5.2, 18), orbs('a', 36, 5, 2.4, 11)],
      [barrage('a', 30, 8, 30, 16, 'heroes', 8), charge('b', 32, 5.8, 19), jam('a', 44, 2, 420)],
    ],
    desperation: [
      charge('b', 26, 6.2, 19),
      charge('b', 22, 6.2, 19),
      barrage('a', 30, 12, 30, 16, 'lane', 6),
    ],
  },
  zenith: {
    id: 'zenith',
    name: 'ZENITH',
    epithet: 'Blade climber of the Spindle',
    stage: 'skyhook',
    isMidBoss: false,
    hp: 6800,
    weakness: 'ice',
    halfWidth: 38,
    height: 88,
    hover: 0,
    moveSpeed: 0.9,
    roamRadius: 200,
    contactDamage: 19,
    restTicks: 74,
    bounty: 420,
    accent: 0xfff2a0,
    eyeColor: 0xff2a6d,
    phases: [
      [charge('a', 46, 5, 20), slam('b', 46, 48, 20, 2), leap('a', 44, 52, 20)],
      [
        charge('a', 40, 5.6, 21),
        leap('a', 38, 54, 21),
        coreSiphon('b', 54, 300, 3.2, 380),
        shockwave('b', 42, 3, 16, 20, 2),
        jam('b', 50, 2, 480),
      ],
      [
        charge('a', 32, 6.2, 22),
        leap('a', 30, 58, 22),
        beam('b', 44, 70, 14, 20, 'turret', 40),
        coreSiphon('b', 46, 320, 4, 440),
        summon('b', 40, 'pallbearer', 4),
      ],
    ],
    desperation: [
      charge('a', 24, 6.8, 22),
      leap('a', 22, 62, 22),
      charge('a', 20, 6.8, 22),
      shockwave('b', 34, 3.4, 17, 22, 3),
    ],
  },
  mulcher: {
    id: 'mulcher',
    name: 'MULCHER',
    epithet: 'Harvester rig',
    stage: 'verdigris',
    isMidBoss: true,
    hp: 3500,
    weakness: 'fire',
    halfWidth: 34,
    height: 54,
    hover: 0,
    moveSpeed: 0.6,
    roamRadius: 170,
    contactDamage: 16,
    restTicks: 70,
    bounty: 200,
    accent: 0xb8ff5a,
    eyeColor: 0x8dff3a,
    phases: [
      [charge('a', 48, 3.8, 18), barrage('b', 44, 5, 30, 15, 'heroes')],
      [
        charge('a', 42, 4.4, 19),
        barrage('b', 40, 7, 30, 16, 'turrets'),
        summon('b', 40, 'mite', 8),
      ],
      [
        charge('a', 34, 5, 20),
        shockwave('a', 40, 2.8, 16, 18, 2),
        barrage('b', 34, 9, 32, 17, 'heroes', 8),
      ],
    ],
    desperation: [
      charge('a', 26, 5.4, 20),
      barrage('b', 30, 14, 32, 17, 'lane', 6),
      charge('a', 22, 5.4, 20),
    ],
  },
  thornmother: {
    id: 'thornmother',
    name: 'THORNMOTHER',
    epithet: 'Assembler heart of the Verdigris Works',
    stage: 'verdigris',
    isMidBoss: false,
    hp: 8400,
    weakness: 'fire',
    halfWidth: 50,
    height: 100,
    hover: 0,
    moveSpeed: 0.28,
    roamRadius: 80,
    contactDamage: 20,
    restTicks: 76,
    bounty: 460,
    accent: 0x8dff3a,
    eyeColor: 0xff2a6d,
    phases: [
      [slam('a', 50, 50, 21, 2), summon('b', 46, 'mite', 8), orbs('b', 46, 6, 2, 13)],
      [
        slam('a', 44, 54, 22, 3),
        summon('b', 42, 'tick', 6),
        coreSiphon('b', 54, 320, 3.6, 420),
        barrage('a', 44, 8, 30, 17, 'turrets', 9),
        jam('b', 50, 3, 480),
      ],
      [
        slam('a', 36, 58, 23, 3, 2.4),
        summon('b', 38, 'broodhauler', 2),
        coreSiphon('b', 46, 340, 4.4, 480),
        orbs('b', 38, 10, 2.4, 14, 0.04, 8),
        beam('a', 44, 90, 16, 21, 'hero', 80),
      ],
    ],
    desperation: [
      summon('b', 36, 'mite', 12),
      slam('a', 34, 62, 23, 5, 2.8),
      orbs('b', 30, 12, 2.6, 14, 0.045, 6),
    ],
  },
  crucibleKnight: {
    id: 'crucibleKnight',
    name: 'CRUCIBLE KNIGHT',
    epithet: 'Executioner of the foundry gate',
    stage: 'kiln',
    isMidBoss: true,
    hp: 4300,
    weakness: 'thunder',
    halfWidth: 26,
    height: 62,
    hover: 0,
    moveSpeed: 1,
    roamRadius: 200,
    contactDamage: 18,
    restTicks: 62,
    bounty: 220,
    accent: 0xff7a2a,
    eyeColor: 0xffd23a,
    phases: [
      [charge('a', 42, 4.8, 20), slam('b', 42, 46, 20, 2)],
      [charge('a', 36, 5.4, 21), slam('b', 36, 50, 21, 2, 2.2), leap('a', 38, 52, 21)],
      [
        charge('a', 28, 6, 22),
        leap('a', 30, 56, 22),
        shockwave('b', 36, 3.2, 17, 20, 2),
        beam('b', 44, 60, 14, 20, 'hero', 40),
      ],
    ],
    desperation: [leap('a', 22, 60, 22), charge('a', 20, 6.4, 22), slam('b', 28, 64, 23, 3, 2.8)],
  },
  magistrate: {
    id: 'magistrate',
    name: 'MAGISTRATE',
    epithet: 'Overseer of the Kiln',
    stage: 'kiln',
    isMidBoss: false,
    hp: 10400,
    weakness: 'thunder',
    halfWidth: 50,
    height: 108,
    hover: 0,
    moveSpeed: 0.42,
    roamRadius: 130,
    contactDamage: 22,
    restTicks: 70,
    bounty: 600,
    accent: 0xff5a2a,
    eyeColor: 0xffe27a,
    phases: [
      [
        slam('a', 48, 54, 23, 2),
        beam('b', 54, 70, 16, 22, 'hero', 30),
        barrage('b', 46, 6, 32, 18, 'heroes'),
        jam('a', 54, 2, 480),
      ],
      [
        slam('a', 42, 58, 24, 3, 2.2),
        beam('b', 46, 80, 16, 22, 'turret', 60),
        coreSiphon('b', 54, 340, 4, 480),
        summon('a', 42, 'bulwark', 2),
        orbs('b', 40, 8, 2.4, 14),
      ],
      [
        slam('a', 34, 62, 25, 3, 2.6),
        beam('b', 40, 100, 18, 23, 'hero', 110),
        coreSiphon('b', 46, 360, 5, 560),
        barrage('b', 36, 12, 32, 19, 'lane', 7),
        jam('a', 44, 3, 540),
        summon('a', 38, 'longeye', 3),
      ],
    ],
    desperation: [
      beam('b', 44, 170, 20, 23, 'hero', 200),
      slam('a', 32, 70, 25, 5, 3),
      barrage('b', 30, 16, 32, 19, 'lane', 5),
    ],
  },
};

export const STAGE_BOSSES: Record<StageId, { mid: BossId; boss: BossId }> = {
  meridian: { mid: 'sandsaw', boss: 'dustmaw' },
  tern: { mid: 'rimehound', boss: 'glacis' },
  deepwell: { mid: 'sluicer', boss: 'undertow' },
  skyhook: { mid: 'gantryHawk', boss: 'zenith' },
  verdigris: { mid: 'mulcher', boss: 'thornmother' },
  kiln: { mid: 'crucibleKnight', boss: 'magistrate' },
};
