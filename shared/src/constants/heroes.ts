import { TICK_RATE } from './game';

export const HERO_IDS = ['kestrel', 'cinder', 'oryx', 'nettle'] as const;
export type HeroId = (typeof HERO_IDS)[number];

export const HERO_PHYSICS = {
  halfWidth: 7,
  height: 34,
  runSpeed: 2.3,
  dashSpeed: 4.0,
  dashTicks: 28,
  dashCooldownTicks: 6,
  airDashTicks: 18,
  jumpSpeed: 6.3,
  gravity: 0.28,
  terminalFallSpeed: 8,
  wallSlideSpeed: 1.7,
  wallKickSpeed: 5.9,
  wallKickLockTicks: 7,
  coyoteTicks: 5,
  jumpBufferTicks: 6,
  hurtLockTicks: 20,
  hurtKnockbackSpeed: 1.4,
  heavyKnockbackSpeed: 4.2,
  heavyKnockbackLift: 4.4,
  invulnerableTicks: 90,
  reviveInvulnerableTicks: 120,
  chargeLevel1Ticks: 40,
  chargeLevel2Ticks: 110,
  meleeHitStopTicks: 4,
  heavyHitStopTicks: 7,
  energyMax: 100,
  energyRegenPerSecond: 3,
  energyPerMeleeHit: 4,
  energyPerShotHit: 1.5,
  energyPerCrystal: 1,
} as const;

export interface HitBoxDef {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MeleeMoveDef {
  startupTicks: number;
  activeTicks: number;
  recoveryTicks: number;
  chainTick: number;
  damage: number;
  knockback: number;
  launch: number;
  lunge: number;
  box: HitBoxDef;
  heavy: boolean;
}

export interface ShotDef {
  damage: number;
  speed: number;
  radius: number;
  lifeTicks: number;
  pierce: number;
  splashRadius: number;
  knockback: number;
  gravity: number;
}

export type SkillId =
  | 'galeRush'
  | 'skybreak'
  | 'suppressor'
  | 'shrapnelCharge'
  | 'lanceDrive'
  | 'vaultBreaker'
  | 'reel'
  | 'maelstrom';

export interface SkillDef {
  id: SkillId;
  name: string;
  description: string;
  cooldownTicks: number;
  energyCost: number;
  durationTicks: number;
  damage: number;
  radius: number;
  reach: number;
}

export interface HeroDef {
  id: HeroId;
  name: string;
  title: string;
  weaponName: string;
  blurb: string;
  color: number;
  colorCss: string;
  maxHp: number;
  runSpeedFactor: number;
  combo: [MeleeMoveDef, MeleeMoveDef, MeleeMoveDef];
  airSlash: MeleeMoveDef;
  dashSlash: MeleeMoveDef;
  shotCooldownTicks: number;
  maxLiveShots: number;
  muzzle: { x: number; y: number };
  shot: ShotDef;
  chargedShot1: ShotDef;
  chargedShot2: ShotDef;
  skills: [SkillDef, SkillDef];
}

const noShotExtras = { pierce: 0, splashRadius: 0, knockback: 0.6, gravity: 0 };

export const HEROES: Record<HeroId, HeroDef> = {
  kestrel: {
    id: 'kestrel',
    name: 'KESTREL',
    title: 'Duelist',
    weaponName: 'ARC EDGE',
    blurb: 'Fast blade work and wide arcs. Lives in the thick of the lane.',
    color: 0x35e0ff,
    colorCss: '#35e0ff',
    maxHp: 100,
    runSpeedFactor: 1.05,
    combo: [
      {
        startupTicks: 3,
        activeTicks: 5,
        recoveryTicks: 9,
        chainTick: 9,
        damage: 18,
        knockback: 1.6,
        launch: 0,
        lunge: 1.2,
        box: { x: 4, y: -40, w: 44, h: 44 },
        heavy: false,
      },
      {
        startupTicks: 3,
        activeTicks: 5,
        recoveryTicks: 10,
        chainTick: 9,
        damage: 18,
        knockback: 1.8,
        launch: 0,
        lunge: 1.4,
        box: { x: 2, y: -46, w: 48, h: 48 },
        heavy: false,
      },
      {
        startupTicks: 5,
        activeTicks: 7,
        recoveryTicks: 15,
        chainTick: 99,
        damage: 28,
        knockback: 3.6,
        launch: 0,
        lunge: 2.2,
        box: { x: 0, y: -52, w: 56, h: 56 },
        heavy: true,
      },
    ],
    airSlash: {
      startupTicks: 2,
      activeTicks: 7,
      recoveryTicks: 8,
      chainTick: 99,
      damage: 17,
      knockback: 1.6,
      launch: 0,
      lunge: 0,
      box: { x: -6, y: -50, w: 50, h: 58 },
      heavy: false,
    },
    dashSlash: {
      startupTicks: 2,
      activeTicks: 8,
      recoveryTicks: 8,
      chainTick: 99,
      damage: 22,
      knockback: 2.2,
      launch: 0,
      lunge: 0,
      box: { x: 0, y: -30, w: 52, h: 30 },
      heavy: false,
    },
    shotCooldownTicks: 10,
    maxLiveShots: 3,
    muzzle: { x: 16, y: -22 },
    shot: { damage: 5, speed: 5.6, radius: 3, lifeTicks: 50, ...noShotExtras },
    chargedShot1: { damage: 14, speed: 6.6, radius: 5, lifeTicks: 55, ...noShotExtras, pierce: 1 },
    chargedShot2: {
      damage: 32,
      speed: 7.4,
      radius: 13,
      lifeTicks: 60,
      pierce: 99,
      splashRadius: 0,
      knockback: 2.4,
      gravity: 0,
    },
    skills: [
      {
        id: 'galeRush',
        name: 'GALE RUSH',
        description: 'Blink through the lane, cutting everything in the path.',
        cooldownTicks: 6 * TICK_RATE,
        energyCost: 25,
        durationTicks: 14,
        damage: 40,
        radius: 0,
        reach: 124,
      },
      {
        id: 'skybreak',
        name: 'SKYBREAK',
        description: 'Rising cut, then a plunging strike that bursts on landing.',
        cooldownTicks: 10 * TICK_RATE,
        energyCost: 40,
        durationTicks: 52,
        damage: 52,
        radius: 54,
        reach: 0,
      },
    ],
  },
  cinder: {
    id: 'cinder',
    name: 'CINDER',
    title: 'Gunner',
    weaponName: 'REPEATER',
    blurb: 'Rapid fire from range. Keeps the far end of the lane thin.',
    color: 0xff3d4d,
    colorCss: '#ff3d4d',
    maxHp: 90,
    runSpeedFactor: 1,
    combo: [
      {
        startupTicks: 3,
        activeTicks: 4,
        recoveryTicks: 9,
        chainTick: 8,
        damage: 12,
        knockback: 1.8,
        launch: 0,
        lunge: 1,
        box: { x: 2, y: -36, w: 30, h: 30 },
        heavy: false,
      },
      {
        startupTicks: 3,
        activeTicks: 5,
        recoveryTicks: 10,
        chainTick: 9,
        damage: 13,
        knockback: 2,
        launch: 0,
        lunge: 1.2,
        box: { x: 2, y: -30, w: 34, h: 30 },
        heavy: false,
      },
      {
        startupTicks: 6,
        activeTicks: 5,
        recoveryTicks: 16,
        chainTick: 99,
        damage: 26,
        knockback: 5,
        launch: 0,
        lunge: 0.4,
        box: { x: 4, y: -38, w: 46, h: 34 },
        heavy: true,
      },
    ],
    airSlash: {
      startupTicks: 2,
      activeTicks: 6,
      recoveryTicks: 8,
      chainTick: 99,
      damage: 12,
      knockback: 1.6,
      launch: 0,
      lunge: 0,
      box: { x: 0, y: -36, w: 32, h: 40 },
      heavy: false,
    },
    dashSlash: {
      startupTicks: 2,
      activeTicks: 7,
      recoveryTicks: 8,
      chainTick: 99,
      damage: 15,
      knockback: 2.4,
      launch: 0,
      lunge: 0,
      box: { x: 0, y: -28, w: 36, h: 28 },
      heavy: false,
    },
    shotCooldownTicks: 6,
    maxLiveShots: 5,
    muzzle: { x: 20, y: -21 },
    shot: { damage: 6, speed: 6.4, radius: 3, lifeTicks: 56, ...noShotExtras },
    chargedShot1: { damage: 18, speed: 7, radius: 5, lifeTicks: 58, ...noShotExtras, pierce: 1 },
    chargedShot2: {
      damage: 30,
      speed: 6.6,
      radius: 9,
      lifeTicks: 62,
      pierce: 0,
      splashRadius: 44,
      knockback: 3,
      gravity: 0,
    },
    skills: [
      {
        id: 'suppressor',
        name: 'SUPPRESSOR',
        description: 'Plant your feet and pour piercing rounds down the lane.',
        cooldownTicks: 8 * TICK_RATE,
        energyCost: 30,
        durationTicks: 84,
        damage: 9,
        radius: 0,
        reach: 300,
      },
      {
        id: 'shrapnelCharge',
        name: 'SHRAPNEL CHARGE',
        description: 'Lob a charge that bursts wide on impact.',
        cooldownTicks: 9 * TICK_RATE,
        energyCost: 35,
        durationTicks: 22,
        damage: 60,
        radius: 58,
        reach: 0,
      },
    ],
  },
  oryx: {
    id: 'oryx',
    name: 'ORYX',
    title: 'Lancer',
    weaponName: 'SUN PIKE',
    blurb: 'Long reach and heavy launches. Breaks formations apart.',
    color: 0xffc83a,
    colorCss: '#ffc83a',
    maxHp: 125,
    runSpeedFactor: 0.94,
    combo: [
      {
        startupTicks: 5,
        activeTicks: 5,
        recoveryTicks: 10,
        chainTick: 11,
        damage: 17,
        knockback: 2.4,
        launch: 0,
        lunge: 1.2,
        box: { x: 10, y: -30, w: 66, h: 16 },
        heavy: false,
      },
      {
        startupTicks: 5,
        activeTicks: 6,
        recoveryTicks: 11,
        chainTick: 12,
        damage: 19,
        knockback: 2.8,
        launch: 0,
        lunge: 1,
        box: { x: 0, y: -26, w: 70, h: 26 },
        heavy: false,
      },
      {
        startupTicks: 7,
        activeTicks: 7,
        recoveryTicks: 18,
        chainTick: 99,
        damage: 30,
        knockback: 1.6,
        launch: 5.4,
        lunge: 1.6,
        box: { x: 4, y: -60, w: 62, h: 60 },
        heavy: true,
      },
    ],
    airSlash: {
      startupTicks: 3,
      activeTicks: 7,
      recoveryTicks: 9,
      chainTick: 99,
      damage: 18,
      knockback: 2.2,
      launch: 0,
      lunge: 0,
      box: { x: 4, y: -22, w: 66, h: 40 },
      heavy: false,
    },
    dashSlash: {
      startupTicks: 3,
      activeTicks: 9,
      recoveryTicks: 9,
      chainTick: 99,
      damage: 24,
      knockback: 3.4,
      launch: 0,
      lunge: 0,
      box: { x: 8, y: -28, w: 70, h: 18 },
      heavy: false,
    },
    shotCooldownTicks: 14,
    maxLiveShots: 2,
    muzzle: { x: 18, y: -24 },
    shot: { damage: 7, speed: 5.4, radius: 3, lifeTicks: 48, ...noShotExtras },
    chargedShot1: { damage: 16, speed: 6.4, radius: 5, lifeTicks: 52, ...noShotExtras, pierce: 2 },
    chargedShot2: {
      damage: 36,
      speed: 8,
      radius: 8,
      lifeTicks: 56,
      pierce: 99,
      splashRadius: 0,
      knockback: 5.2,
      gravity: 0,
    },
    skills: [
      {
        id: 'lanceDrive',
        name: 'LANCE DRIVE',
        description: 'Charge with the pike levelled and drive the line backwards.',
        cooldownTicks: 7 * TICK_RATE,
        energyCost: 25,
        durationTicks: 20,
        damage: 34,
        radius: 0,
        reach: 136,
      },
      {
        id: 'vaultBreaker',
        name: 'VAULT BREAKER',
        description: 'Vault high and slam down, launching everything nearby.',
        cooldownTicks: 11 * TICK_RATE,
        energyCost: 40,
        durationTicks: 50,
        damage: 56,
        radius: 62,
        reach: 96,
      },
    ],
  },
  nettle: {
    id: 'nettle',
    name: 'NETTLE',
    title: 'Controller',
    weaponName: 'THORN LASHES',
    blurb: 'Twin chain whips that grab, drag and bind. Sets up every kill zone.',
    color: 0x8dff3a,
    colorCss: '#8dff3a',
    maxHp: 95,
    runSpeedFactor: 1.08,
    combo: [
      {
        startupTicks: 4,
        activeTicks: 5,
        recoveryTicks: 9,
        chainTick: 10,
        damage: 12,
        knockback: 1,
        launch: 0,
        lunge: 0.6,
        box: { x: 8, y: -30, w: 78, h: 14 },
        heavy: false,
      },
      {
        startupTicks: 4,
        activeTicks: 5,
        recoveryTicks: 10,
        chainTick: 10,
        damage: 13,
        knockback: 1,
        launch: 0,
        lunge: 0.6,
        box: { x: 8, y: -40, w: 84, h: 22 },
        heavy: false,
      },
      {
        startupTicks: 6,
        activeTicks: 7,
        recoveryTicks: 16,
        chainTick: 99,
        damage: 22,
        knockback: -2.6,
        launch: 0,
        lunge: 0.4,
        box: { x: 4, y: -52, w: 92, h: 52 },
        heavy: true,
      },
    ],
    airSlash: {
      startupTicks: 3,
      activeTicks: 7,
      recoveryTicks: 8,
      chainTick: 99,
      damage: 13,
      knockback: 1,
      launch: 0,
      lunge: 0,
      box: { x: 0, y: -44, w: 78, h: 50 },
      heavy: false,
    },
    dashSlash: {
      startupTicks: 2,
      activeTicks: 8,
      recoveryTicks: 8,
      chainTick: 99,
      damage: 16,
      knockback: 1.4,
      launch: 0,
      lunge: 0,
      box: { x: 4, y: -26, w: 80, h: 20 },
      heavy: false,
    },
    shotCooldownTicks: 11,
    maxLiveShots: 3,
    muzzle: { x: 16, y: -23 },
    shot: { damage: 5, speed: 5.8, radius: 3, lifeTicks: 50, ...noShotExtras },
    chargedShot1: { damage: 13, speed: 6.6, radius: 5, lifeTicks: 54, ...noShotExtras, pierce: 1 },
    chargedShot2: {
      damage: 24,
      speed: 6.8,
      radius: 9,
      lifeTicks: 58,
      pierce: 0,
      splashRadius: 56,
      knockback: -3,
      gravity: 0,
    },
    skills: [
      {
        id: 'reel',
        name: 'REEL',
        description: 'Lash out far, bind what you catch and drag flyers out of the sky.',
        cooldownTicks: 7 * TICK_RATE,
        energyCost: 25,
        durationTicks: 26,
        damage: 26,
        radius: 0,
        reach: 168,
      },
      {
        id: 'maelstrom',
        name: 'MAELSTROM',
        description: 'Spin both lashes, dragging enemies in and cutting them down.',
        cooldownTicks: 12 * TICK_RATE,
        energyCost: 40,
        durationTicks: 96,
        damage: 8,
        radius: 70,
        reach: 0,
      },
    ],
  },
};

export const UPGRADE_TRACKS = [
  'vitality',
  'weapon',
  'buster',
  'skill1',
  'skill2',
  'engineer',
] as const;
export type UpgradeTrack = (typeof UPGRADE_TRACKS)[number];
export const UPGRADE_MAX_RANK = 3;
export const UPGRADE_RANK_COST = [1, 2, 3] as const;

export interface UpgradeTrackDef {
  track: UpgradeTrack;
  name: string;
  description: string;
}

export const UPGRADES: Record<UpgradeTrack, UpgradeTrackDef> = {
  vitality: { track: 'vitality', name: 'PLATING', description: '+15% health per rank' },
  weapon: { track: 'weapon', name: 'EDGE TUNING', description: '+12% melee damage per rank' },
  buster: {
    track: 'buster',
    name: 'CAPACITOR',
    description: '+12% shot damage and faster charge per rank',
  },
  skill1: { track: 'skill1', name: 'SKILL I', description: '+20% damage, shorter cooldown' },
  skill2: { track: 'skill2', name: 'SKILL II', description: '+20% damage, shorter cooldown' },
  engineer: { track: 'engineer', name: 'FIELD KIT', description: 'Turrets cost 6% less per rank' },
};

export const UPGRADE_EFFECT = {
  vitalityPerRank: 0.15,
  weaponPerRank: 0.12,
  busterDamagePerRank: 0.12,
  busterChargePerRank: 0.12,
  skillDamagePerRank: 0.2,
  skillCooldownPerRank: 0.1,
  engineerDiscountPerRank: 0.06,
} as const;

export type UpgradeRanks = Record<UpgradeTrack, number>;

export function emptyUpgradeRanks(): UpgradeRanks {
  return { vitality: 0, weapon: 0, buster: 0, skill1: 0, skill2: 0, engineer: 0 };
}
