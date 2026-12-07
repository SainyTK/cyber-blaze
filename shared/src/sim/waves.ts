import { ENEMY_SCALING } from '../constants/enemies';
import { BOSS_WARNING_TICKS, TICK_RATE, VICTORY_TICKS, WAVE_BREAK_TICKS } from '../constants/game';
import { HERO_ACT } from '../types/hero';
import type { WaveDef } from '../types/stage';
import { spawnBoss } from './boss';
import { destroyAllEnemies, spawnEnemy } from './enemies';
import { clearBossHazards } from './hazards';
import { computeRank } from './rank';
import type { World } from './world';
import { emit } from './world';

const REINFORCEMENT_DELAY_TICKS = 7 * TICK_RATE;
const REINFORCEMENT_COUNT_FACTOR = 0.6;
const MAX_LIVE_ENEMIES = 150;
const BREAK_HOLD_ENEMIES = 10;
const BREAK_HOLD_PER_PLAYER = 6;
const BREAK_HOLD_MAX_TICKS = 14 * TICK_RATE;
const REINFORCEMENT_ENEMY_CAP = 14;
const REINFORCEMENT_CAP_PER_PLAYER = 8;
const VICTORY_POSE_DELAY_TICKS = 70;

function currentWave(world: World): WaveDef {
  return world.stage.def.waves[world.waveIndex];
}

function armSpawns(world: World, countFactor: number): void {
  const wave = currentWave(world);
  const playerFactor = 1 + ENEMY_SCALING.countPerExtraPlayer * (world.playerCount - 1);
  world.waveTick = 0;
  world.waveSpawnsDone = false;
  world.waveCursors = wave.groups.map((group) => ({
    spawned: 0,
    nextTick: Math.round(group.startSeconds * TICK_RATE),
    total: Math.max(1, Math.round(group.count * playerFactor * countFactor)),
  }));
}

export function startWave(world: World, index: number): void {
  world.waveIndex = index;
  armSpawns(world, 1);
  const wave = currentWave(world);
  emit(world, { type: 'waveStart', wave: index + 1, total: world.stage.def.waves.length });
  if (wave.boss) {
    world.phase = 'bossWarning';
    world.phaseTicksLeft = BOSS_WARNING_TICKS;
    world.pendingBossWave = true;
    emit(world, { type: 'bossWarning', boss: wave.boss });
  } else {
    world.phase = 'wave';
    world.phaseTicksLeft = 0;
    world.pendingBossWave = false;
  }
}

function stepSpawns(world: World): void {
  const wave = currentWave(world);
  let done = true;
  for (let index = 0; index < wave.groups.length; index += 1) {
    const group = wave.groups[index];
    const cursor = world.waveCursors[index];
    if (cursor.spawned >= cursor.total) {
      continue;
    }
    done = false;
    if (world.waveTick >= cursor.nextTick && world.enemies.length < MAX_LIVE_ENEMIES) {
      spawnEnemy(world, group.kind, group.lane, 0);
      cursor.spawned += 1;
      cursor.nextTick = world.waveTick + Math.max(6, Math.round(group.gapSeconds * TICK_RATE));
    }
  }
  world.waveTick += 1;
  if (done && !world.waveSpawnsDone) {
    world.waveSpawnsDone = true;
    world.reinforcementTick = REINFORCEMENT_DELAY_TICKS;
    emit(world, { type: 'waveSpawnsDone', wave: world.waveIndex + 1 });
  }
}

function beginVictory(world: World): void {
  destroyAllEnemies(world);
  clearBossHazards(world);
  world.shots.length = 0;
  world.phase = 'victory';
  world.phaseTicksLeft = VICTORY_TICKS;
  world.stats.endTick = world.tick;
}

function stepWavePhase(world: World): void {
  stepSpawns(world);
  if (!world.waveSpawnsDone) {
    return;
  }
  const wave = currentWave(world);
  const lastWave = world.waveIndex >= world.stage.def.waves.length - 1;
  if (wave.boss) {
    if (world.boss) {
      world.reinforcementTick -= 1;
      const crowded =
        world.enemies.length >
        REINFORCEMENT_ENEMY_CAP + REINFORCEMENT_CAP_PER_PLAYER * world.playerCount;
      if (world.reinforcementTick <= 0 && !crowded) {
        armSpawns(world, REINFORCEMENT_COUNT_FACTOR);
      }
      return;
    }
    if (lastWave) {
      beginVictory(world);
      return;
    }
  } else if (lastWave) {
    if (world.enemies.length === 0) {
      beginVictory(world);
    }
    return;
  }
  world.phase = 'break';
  world.phaseTicksLeft = WAVE_BREAK_TICKS;
  world.breakHoldTicks = 0;
}

function stepVictory(world: World): void {
  world.phaseTicksLeft -= 1;
  if (world.phaseTicksLeft === VICTORY_TICKS - VICTORY_POSE_DELAY_TICKS) {
    for (const hero of world.heroes) {
      if (hero.active && hero.act !== HERO_ACT.down) {
        hero.act = HERO_ACT.victory;
        hero.actTick = 0;
        hero.vx = 0;
      }
    }
  }
  if (world.phaseTicksLeft <= 0 && !world.resultEmitted) {
    world.resultEmitted = true;
    world.phaseTicksLeft = 0;
    emit(world, { type: 'stageClear', result: computeRank(world) });
  }
}

export function stepMatch(world: World): void {
  switch (world.phase) {
    case 'intro': {
      world.phaseTicksLeft -= 1;
      if (world.phaseTicksLeft <= 0) {
        world.stats.startTick = world.tick;
        startWave(world, 0);
      }
      break;
    }
    case 'bossWarning': {
      world.phaseTicksLeft -= 1;
      if (world.phaseTicksLeft <= 0) {
        const wave = currentWave(world);
        if (wave.boss) {
          spawnBoss(world, wave.boss);
        }
        world.phase = 'wave';
      }
      break;
    }
    case 'wave': {
      stepWavePhase(world);
      break;
    }
    case 'break': {
      const swamped =
        world.enemies.length > BREAK_HOLD_ENEMIES + BREAK_HOLD_PER_PLAYER * world.playerCount;
      if (swamped && world.breakHoldTicks < BREAK_HOLD_MAX_TICKS) {
        world.breakHoldTicks += 1;
        break;
      }
      world.phaseTicksLeft -= 1;
      if (world.phaseTicksLeft <= 0) {
        startWave(world, world.waveIndex + 1);
      }
      break;
    }
    case 'victory': {
      stepVictory(world);
      break;
    }
    case 'coreDown': {
      if (world.phaseTicksLeft > 0) {
        world.phaseTicksLeft -= 1;
      }
      break;
    }
  }
}
