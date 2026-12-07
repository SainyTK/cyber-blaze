import type { BossId, BossPatternType } from '../constants/bosses';
import type { Element } from '../constants/elements';
import type { EnemyKind } from '../constants/enemies';
import type { RankLetter } from '../constants/rank';
import type { TurretKind } from '../constants/turrets';
import type { HeroCue, HeroStats } from './hero';

export type HitTarget = 'enemy' | 'boss' | 'hero' | 'barrier' | 'turret' | 'core';
export type HitSource = 'melee' | 'shot' | 'skill' | 'turret' | 'enemy' | 'hazard' | 'status';
export type ExplosionKind = 'small' | 'mortar' | 'mine' | 'bomb' | 'skill' | 'boss' | 'death';
export type ShotKind =
  | 'heroShot'
  | 'heroCharge1'
  | 'heroCharge2'
  | 'heroRound'
  | 'grenade'
  | 'pulse'
  | 'mortar'
  | 'rifle'
  | 'sniper'
  | 'bossOrb'
  | 'bossShell';
export type BuildDenyReason =
  | 'crystals'
  | 'reach'
  | 'occupied'
  | 'maxLevel'
  | 'notBuilder'
  | 'windowClosed';

export interface RankResult {
  letter: RankLetter;
  score: number;
  timeScore: number;
  damageScore: number;
  coreScore: number;
  killScore: number;
  clearSeconds: number;
  parSeconds: number;
  damageTaken: number;
  coreHpFraction: number;
  enemiesDestroyed: number;
  enemiesTotal: number;
  skillPoints: number;
  heroStats: HeroStats[];
}

export type GameEvent =
  | {
      type: 'hit';
      target: HitTarget;
      targetId: number;
      source: HitSource;
      slot: number;
      x: number;
      y: number;
      dir: number;
      damage: number;
      element: Element;
      heavy: boolean;
      weak: boolean;
      blocked: boolean;
    }
  | {
      type: 'enemyDown';
      id: number;
      kind: EnemyKind;
      x: number;
      y: number;
      dir: number;
      slot: number;
    }
  | {
      type: 'explosion';
      kind: ExplosionKind;
      x: number;
      y: number;
      radius: number;
      element: Element;
    }
  | {
      type: 'shotFired';
      kind: ShotKind;
      x: number;
      y: number;
      angle: number;
      slot: number;
      socket: number;
    }
  | { type: 'arc'; points: number[]; element: Element; socket: number }
  | { type: 'scorch'; x: number; y: number; radius: number; ticks: number }
  | { type: 'turretBuilt'; socket: number; kind: TurretKind; slot: number }
  | { type: 'turretUpgraded'; socket: number; kind: TurretKind; level: number; slot: number }
  | { type: 'turretSold'; socket: number; kind: TurretKind; slot: number }
  | { type: 'turretOnline'; socket: number; kind: TurretKind }
  | { type: 'turretOffline'; socket: number; kind: TurretKind }
  | { type: 'barrierDown'; socket: number }
  | { type: 'barrierUp'; socket: number }
  | { type: 'buildDenied'; slot: number; reason: BuildDenyReason }
  | { type: 'crystalDrop'; x: number; y: number; value: number }
  | { type: 'crystalPickup'; slot: number; x: number; y: number; value: number }
  | { type: 'heroCue'; slot: number; cue: HeroCue; x: number; y: number; facing: number }
  | { type: 'reviveProgress'; slot: number; by: number }
  | { type: 'sniperLock'; id: number; slot: number }
  | { type: 'mineArmed'; id: number; x: number; y: number }
  | { type: 'waveStart'; wave: number; total: number }
  | { type: 'waveSpawnsDone'; wave: number }
  | { type: 'bossWarning'; boss: BossId }
  | { type: 'bossIntro'; boss: BossId; x: number; y: number }
  | { type: 'bossTelegraph'; pattern: BossPatternType; x: number; y: number; ticks: number }
  | { type: 'bossStrike'; pattern: BossPatternType; x: number; y: number }
  | { type: 'bossStep'; x: number; y: number }
  | { type: 'bossPhase'; phase: number; desperation: boolean }
  | { type: 'bossStagger'; x: number; y: number }
  | { type: 'bossDown'; boss: BossId; x: number; y: number }
  | { type: 'coreHit'; damage: number; x: number; y: number; hpFraction: number }
  | { type: 'coreDown' }
  | { type: 'squadWipe' }
  | { type: 'squadRespawn' }
  | { type: 'stageClear'; result: RankResult };

export type GameEventType = GameEvent['type'];
