import type { GameEvent, GameEventType, RankResult } from '../types';
import {
  BOSS_ID_TABLE,
  BOSS_PATTERN_TABLE,
  BUILD_DENY_REASON_TABLE,
  ELEMENT_TABLE,
  ENEMY_KIND_TABLE,
  EXPLOSION_KIND_TABLE,
  HERO_CUE_TABLE,
  HIT_SOURCE_TABLE,
  HIT_TARGET_TABLE,
  SHOT_KIND_TABLE,
  TURRET_KIND_TABLE,
} from './enum-tables';
import type { EventField } from './event-field';
import {
  ANGLE_FIELD,
  enumField,
  FLAG_FIELD,
  FLOAT_FIELD,
  INT_FIELD,
  jsonObjectField,
  POSITION_FIELD,
  POSITION_LIST_FIELD,
  UINT_FIELD,
} from './event-field';

type EventFields<Type extends GameEventType> = Omit<Extract<GameEvent, { type: Type }>, 'type'>;

type FieldSchema<Value> = [Value] extends [boolean] ? typeof FLAG_FIELD : EventField<Value>;

type EventSchemas = {
  readonly [Type in GameEventType]: {
    readonly [Name in keyof EventFields<Type>]: FieldSchema<EventFields<Type>[Name]>;
  };
};

const BOSS_ID_FIELD = enumField(BOSS_ID_TABLE);
const BOSS_PATTERN_FIELD = enumField(BOSS_PATTERN_TABLE);
const ELEMENT_FIELD = enumField(ELEMENT_TABLE);
const TURRET_KIND_FIELD = enumField(TURRET_KIND_TABLE);

export const EVENT_SCHEMAS: EventSchemas = {
  hit: {
    target: enumField(HIT_TARGET_TABLE),
    targetId: UINT_FIELD,
    source: enumField(HIT_SOURCE_TABLE),
    slot: INT_FIELD,
    x: POSITION_FIELD,
    y: POSITION_FIELD,
    dir: INT_FIELD,
    damage: FLOAT_FIELD,
    element: ELEMENT_FIELD,
    heavy: FLAG_FIELD,
    weak: FLAG_FIELD,
    blocked: FLAG_FIELD,
  },
  enemyDown: {
    id: UINT_FIELD,
    kind: enumField(ENEMY_KIND_TABLE),
    x: POSITION_FIELD,
    y: POSITION_FIELD,
    dir: INT_FIELD,
    slot: INT_FIELD,
  },
  explosion: {
    kind: enumField(EXPLOSION_KIND_TABLE),
    x: POSITION_FIELD,
    y: POSITION_FIELD,
    radius: FLOAT_FIELD,
    element: ELEMENT_FIELD,
  },
  shotFired: {
    kind: enumField(SHOT_KIND_TABLE),
    x: POSITION_FIELD,
    y: POSITION_FIELD,
    angle: ANGLE_FIELD,
    slot: INT_FIELD,
    socket: INT_FIELD,
  },
  arc: {
    points: POSITION_LIST_FIELD,
    element: ELEMENT_FIELD,
    socket: INT_FIELD,
  },
  scorch: {
    x: POSITION_FIELD,
    y: POSITION_FIELD,
    radius: FLOAT_FIELD,
    ticks: UINT_FIELD,
  },
  turretBuilt: {
    socket: INT_FIELD,
    kind: TURRET_KIND_FIELD,
    slot: INT_FIELD,
  },
  turretUpgraded: {
    socket: INT_FIELD,
    kind: TURRET_KIND_FIELD,
    level: UINT_FIELD,
    slot: INT_FIELD,
  },
  turretSold: {
    socket: INT_FIELD,
    kind: TURRET_KIND_FIELD,
    slot: INT_FIELD,
  },
  turretOnline: {
    socket: INT_FIELD,
    kind: TURRET_KIND_FIELD,
  },
  turretOffline: {
    socket: INT_FIELD,
    kind: TURRET_KIND_FIELD,
  },
  barrierDown: {
    socket: INT_FIELD,
  },
  barrierUp: {
    socket: INT_FIELD,
  },
  buildDenied: {
    slot: INT_FIELD,
    reason: enumField(BUILD_DENY_REASON_TABLE),
  },
  crystalDrop: {
    x: POSITION_FIELD,
    y: POSITION_FIELD,
    value: UINT_FIELD,
  },
  crystalPickup: {
    slot: INT_FIELD,
    x: POSITION_FIELD,
    y: POSITION_FIELD,
    value: UINT_FIELD,
  },
  heroCue: {
    slot: INT_FIELD,
    cue: enumField(HERO_CUE_TABLE),
    x: POSITION_FIELD,
    y: POSITION_FIELD,
    facing: INT_FIELD,
  },
  reviveProgress: {
    slot: INT_FIELD,
    by: INT_FIELD,
  },
  sniperLock: {
    id: UINT_FIELD,
    slot: INT_FIELD,
  },
  mineArmed: {
    id: UINT_FIELD,
    x: POSITION_FIELD,
    y: POSITION_FIELD,
  },
  waveStart: {
    wave: UINT_FIELD,
    total: UINT_FIELD,
  },
  waveSpawnsDone: {
    wave: UINT_FIELD,
  },
  bossWarning: {
    boss: BOSS_ID_FIELD,
  },
  bossIntro: {
    boss: BOSS_ID_FIELD,
    x: POSITION_FIELD,
    y: POSITION_FIELD,
  },
  bossTelegraph: {
    pattern: BOSS_PATTERN_FIELD,
    x: POSITION_FIELD,
    y: POSITION_FIELD,
    ticks: UINT_FIELD,
  },
  bossStrike: {
    pattern: BOSS_PATTERN_FIELD,
    x: POSITION_FIELD,
    y: POSITION_FIELD,
  },
  bossStep: {
    x: POSITION_FIELD,
    y: POSITION_FIELD,
  },
  bossPhase: {
    phase: UINT_FIELD,
    desperation: FLAG_FIELD,
  },
  bossStagger: {
    x: POSITION_FIELD,
    y: POSITION_FIELD,
  },
  bossDown: {
    boss: BOSS_ID_FIELD,
    x: POSITION_FIELD,
    y: POSITION_FIELD,
  },
  coreHit: {
    damage: FLOAT_FIELD,
    x: POSITION_FIELD,
    y: POSITION_FIELD,
    hpFraction: FLOAT_FIELD,
  },
  coreDown: {},
  squadWipe: {},
  squadRespawn: {},
  stageClear: {
    result: jsonObjectField<RankResult>(),
  },
};
