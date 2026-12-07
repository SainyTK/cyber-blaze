import { MAX_PLAYERS, STAGE_INTRO_TICKS, STARTING_CRYSTALS } from '../constants/game';
import type { HeroLoadout, HeroStats } from '../types/hero';
import type { StageDef } from '../types/stage';
import { createRng } from '../utils/rng';
import { createHeroState, createHeroStepOutput, createInactiveHeroState, deriveHero } from './hero';
import { createStageRuntime } from './stage-runtime';
import type { World } from './world';

const CORE_BASE_HP = 100;
const CRYSTALS_PER_EXTRA_PLAYER = 50;
const CRYSTALS_PER_STAGE = 30;

export interface WorldOptions {
  stage: StageDef;
  seed: number;
  loadouts: (HeroLoadout | null)[];
}

function emptyStats(): HeroStats {
  return { damageDealt: 0, damageTaken: 0, kills: 0, crystals: 0, builds: 0, revives: 0, downs: 0 };
}

export function createWorld(options: WorldOptions): World {
  const stage = createStageRuntime(options.stage);
  const playerCount = Math.max(1, options.loadouts.filter((loadout) => loadout !== null).length);
  const world: World = {
    tick: 0,
    rng: createRng(options.seed),
    stage,
    stageIndex: options.stage.index,
    playerCount,
    phase: 'intro',
    phaseTicksLeft: STAGE_INTRO_TICKS,
    waveIndex: 0,
    waveTick: 0,
    waveCursors: [],
    waveSpawnsDone: false,
    reinforcementTick: 0,
    breakHoldTicks: 0,
    pendingBossWave: false,
    heroes: [],
    derived: [],
    heroOutputs: [],
    heroStats: [],
    enemies: [],
    laneOrder: stage.lanes.map(() => []),
    turrets: options.stage.sockets.map(() => null),
    shots: [],
    hazards: [],
    pickups: [],
    boss: null,
    coreHp: CORE_BASE_HP,
    coreMaxHp: CORE_BASE_HP,
    crystals:
      STARTING_CRYSTALS +
      CRYSTALS_PER_EXTRA_PLAYER * (playerCount - 1) +
      CRYSTALS_PER_STAGE * options.stage.index,
    wipeTicksLeft: 0,
    nextId: 0,
    events: [],
    buildQueue: [],
    stats: { enemiesTotal: 0, enemiesDestroyed: 0, enemiesLeaked: 0, startTick: 0, endTick: 0 },
    bossDefeated: false,
    resultEmitted: false,
  };
  for (let slot = 0; slot < MAX_PLAYERS; slot += 1) {
    const loadout = options.loadouts[slot] ?? null;
    world.heroOutputs.push(createHeroStepOutput());
    world.heroStats.push(emptyStats());
    if (!loadout) {
      world.derived.push(null);
      world.heroes.push(createInactiveHeroState(slot));
      continue;
    }
    const derived = deriveHero(loadout);
    const spawn = options.stage.heroSpawns[slot % options.stage.heroSpawns.length];
    world.derived.push(derived);
    world.heroes.push(createHeroState(slot, derived, spawn.x, spawn.y));
  }
  return world;
}

export function addHeroToWorld(world: World, slot: number, loadout: HeroLoadout): void {
  if (world.heroes[slot].active) {
    return;
  }
  const derived = deriveHero(loadout);
  const spawn = world.stage.def.heroSpawns[slot % world.stage.def.heroSpawns.length];
  world.derived[slot] = derived;
  world.heroes[slot] = createHeroState(slot, derived, spawn.x, spawn.y);
  world.playerCount = world.heroes.filter((hero) => hero.active).length;
}
