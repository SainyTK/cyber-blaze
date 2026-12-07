import type { BossDef, BossPattern, BossPose } from '../constants/bosses';
import type { Element } from '../constants/elements';
import type { EnemyDef } from '../constants/enemies';
import type { TurretKind } from '../constants/turrets';
import type { GameEvent, ShotKind } from '../types/events';
import type { HeroState, HeroStats, HeroStepOutput } from '../types/hero';
import type { BuildCommand } from '../types/input';
import type {
  BossAnim,
  HazardShape,
  HazardView,
  MatchPhase,
  TurretStatus,
} from '../types/snapshot';
import type { Rng } from '../utils/rng';
import type { HeroDerived } from './hero';
import type { StageRuntime } from './stage-runtime';

export interface Enemy {
  id: number;
  def: EnemyDef;
  lane: number;
  distance: number;
  x: number;
  y: number;
  dirX: number;
  dirY: number;
  angle: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  push: number;
  airY: number;
  airVelocity: number;
  stun: number;
  slowTicks: number;
  slowFactor: number;
  burnTicks: number;
  burnDamage: number;
  burnSlot: number;
  chillTicks: number;
  shockTicks: number;
  shieldUp: boolean;
  attackCooldown: number;
  windup: number;
  attacking: number;
  armed: boolean;
  blocked: boolean;
  hopping: boolean;
  targetSlot: number;
  aimX: number;
  aimY: number;
  bounty: number;
  lastHitSlot: number;
  hitMarks: number[];
  dead: boolean;
  bornTick: number;
  historyX: Float32Array;
  historyY: Float32Array;
}

export interface Turret {
  socket: number;
  kind: TurretKind;
  level: number;
  status: TurretStatus;
  statusTicks: number;
  aim: number;
  cooldown: number;
  hp: number;
  barrierHp: number;
  barrierDownTicks: number;
  builder: number;
  builtTick: number;
  spent: number;
  x: number;
  y: number;
  muzzleX: number;
  muzzleY: number;
}

export type ShotTeam = 'hero' | 'turret' | 'enemy';

export interface Shot {
  id: number;
  kind: ShotKind;
  team: ShotTeam;
  slot: number;
  seq: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  radius: number;
  ttl: number;
  damage: number;
  element: Element;
  pierce: number;
  splashRadius: number;
  knockback: number;
  heavy: boolean;
  breaksShield: boolean;
  targetId: number;
  homing: number;
  ignoresTerrain: boolean;
  scorchDamage: number;
  hitIds: number[];
}

export interface Hazard {
  id: number;
  shape: HazardShape;
  pattern: HazardView['pattern'];
  x: number;
  y: number;
  radius: number;
  angle: number;
  length: number;
  windupLeft: number;
  windupTotal: number;
  activeLeft: number;
  damage: number;
  element: Element;
  heavy: boolean;
  hitsHeroes: boolean;
  hitsEnemies: boolean;
  hitsTurrets: boolean;
  hitsCore: boolean;
  intervalTicks: number;
  velocityX: number;
  sweepPerTick: number;
  shockwaveSpeed: number;
  slot: number;
  struck: boolean;
  heroCooldowns: number[];
}

export interface Pickup {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  age: number;
}

export type BossState =
  | 'intro'
  | 'idle'
  | 'windup'
  | 'strike'
  | 'recover'
  | 'stagger'
  | 'shift'
  | 'dying';

export interface Boss {
  id: number;
  def: BossDef;
  x: number;
  y: number;
  homeX: number;
  groundY: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  phase: number;
  state: BossState;
  stateTick: number;
  anim: BossAnim;
  pose: BossPose;
  pattern: BossPattern | null;
  patternCursor: number;
  queue: BossPattern[];
  repeatsLeft: number;
  strikeTick: number;
  strikeTotal: number;
  restLeft: number;
  restFactor: number;
  targetX: number;
  targetY: number;
  chargeDir: 1 | -1;
  leapFromX: number;
  siphoning: boolean;
  siphonDamageTaken: number;
  staggerMeter: number;
  staggerCooldown: number;
  desperation: boolean;
  hitMarks: number[];
  stepTimer: number;
}

export interface WaveGroupCursor {
  spawned: number;
  nextTick: number;
  total: number;
}

export interface MatchStats {
  enemiesTotal: number;
  enemiesDestroyed: number;
  enemiesLeaked: number;
  startTick: number;
  endTick: number;
}

export interface QueuedBuild {
  slot: number;
  command: BuildCommand;
}

export interface World {
  tick: number;
  rng: Rng;
  stage: StageRuntime;
  stageIndex: number;
  playerCount: number;
  phase: MatchPhase;
  phaseTicksLeft: number;
  waveIndex: number;
  waveTick: number;
  waveCursors: WaveGroupCursor[];
  waveSpawnsDone: boolean;
  reinforcementTick: number;
  breakHoldTicks: number;
  pendingBossWave: boolean;
  heroes: HeroState[];
  derived: (HeroDerived | null)[];
  heroOutputs: HeroStepOutput[];
  heroStats: HeroStats[];
  enemies: Enemy[];
  laneOrder: Enemy[][];
  turrets: (Turret | null)[];
  shots: Shot[];
  hazards: Hazard[];
  pickups: Pickup[];
  boss: Boss | null;
  coreHp: number;
  coreMaxHp: number;
  crystals: number;
  wipeTicksLeft: number;
  nextId: number;
  events: GameEvent[];
  buildQueue: QueuedBuild[];
  stats: MatchStats;
  bossDefeated: boolean;
  resultEmitted: boolean;
}

export function allocateId(world: World): number {
  world.nextId += 1;
  return world.nextId;
}

export function emit(world: World, event: GameEvent): void {
  world.events.push(event);
}
