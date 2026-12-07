import type {
  BossId,
  BossPatternType,
  BossPose,
  Element,
  EnemyKind,
  TurretKind,
} from '../constants';
import { BOSS_IDS, ELEMENTS, ENEMY_KINDS, TURRET_KINDS } from '../constants';
import type {
  BossAnim,
  BuildDenyReason,
  ExplosionKind,
  HazardShape,
  HazardView,
  HeroCue,
  HitSource,
  HitTarget,
  MatchPhase,
  ShotKind,
  TurretStatus,
} from '../types';
import { enumTable } from './enum-table';

export const ELEMENT_TABLE = enumTable<Element>('element')(ELEMENTS);

export const ENEMY_KIND_TABLE = enumTable<EnemyKind>('enemy kind')(ENEMY_KINDS);

export const TURRET_KIND_TABLE = enumTable<TurretKind>('turret kind')(TURRET_KINDS);

export const BOSS_ID_TABLE = enumTable<BossId>('boss id')(BOSS_IDS);

export const MATCH_PHASE_TABLE = enumTable<MatchPhase>('match phase')([
  'intro',
  'wave',
  'break',
  'bossWarning',
  'victory',
  'coreDown',
]);

export const TURRET_STATUS_TABLE = enumTable<TurretStatus>('turret status')([
  'building',
  'online',
  'upgrading',
  'offline',
]);

export const SHOT_KIND_TABLE = enumTable<ShotKind>('shot kind')([
  'heroShot',
  'heroCharge1',
  'heroCharge2',
  'heroRound',
  'grenade',
  'pulse',
  'mortar',
  'rifle',
  'sniper',
  'bossOrb',
  'bossShell',
]);

export const HAZARD_SHAPE_TABLE = enumTable<HazardShape>('hazard shape')([
  'circle',
  'beam',
  'wave',
]);

export const BOSS_PATTERN_TABLE = enumTable<BossPatternType>('boss pattern')([
  'slam',
  'barrage',
  'beam',
  'charge',
  'summon',
  'coreSiphon',
  'jam',
  'orbs',
  'shockwave',
  'leap',
]);

export const HAZARD_PATTERN_TABLE = enumTable<HazardView['pattern']>('hazard pattern')([
  'slam',
  'barrage',
  'beam',
  'charge',
  'summon',
  'coreSiphon',
  'jam',
  'orbs',
  'shockwave',
  'leap',
  'mine',
  'scorch',
  'sniper',
]);

export const BOSS_ANIM_TABLE = enumTable<BossAnim>('boss animation')([
  'intro',
  'idle',
  'move',
  'windup',
  'strike',
  'stagger',
  'roar',
  'dying',
]);

export const BOSS_POSE_TABLE = enumTable<BossPose>('boss pose')(['a', 'b']);

export const HIT_TARGET_TABLE = enumTable<HitTarget>('hit target')([
  'enemy',
  'boss',
  'hero',
  'barrier',
  'turret',
  'core',
]);

export const HIT_SOURCE_TABLE = enumTable<HitSource>('hit source')([
  'melee',
  'shot',
  'skill',
  'turret',
  'enemy',
  'hazard',
  'status',
]);

export const EXPLOSION_KIND_TABLE = enumTable<ExplosionKind>('explosion kind')([
  'small',
  'mortar',
  'mine',
  'bomb',
  'skill',
  'boss',
  'death',
]);

export const BUILD_DENY_REASON_TABLE = enumTable<BuildDenyReason>('build deny reason')([
  'crystals',
  'reach',
  'occupied',
  'maxLevel',
  'notBuilder',
  'windowClosed',
]);

export const HERO_CUE_TABLE = enumTable<HeroCue>('hero cue')([
  'jump',
  'dash',
  'airDash',
  'wallKick',
  'land',
  'swing1',
  'swing2',
  'swing3',
  'airSwing',
  'dashSwing',
  'shot',
  'chargedShot1',
  'chargedShot2',
  'skill1',
  'skill2',
  'skillImpact',
  'hurt',
  'down',
  'revive',
  'respawn',
]);
