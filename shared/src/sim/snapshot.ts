import { SELL_WINDOW_TICKS } from '../constants/game';
import {
  ENEMY_FLAG,
  type EnemyView,
  type HazardView,
  type Snapshot,
  type TurretView,
} from '../types/snapshot';
import type { Enemy, Hazard, Turret, World } from './world';

function enemyFlags(enemy: Enemy): number {
  let flags = 0;
  if (enemy.shieldUp) {
    flags |= ENEMY_FLAG.shieldUp;
  }
  if (enemy.slowTicks > 0) {
    flags |= ENEMY_FLAG.slowed;
  }
  if (enemy.burnTicks > 0) {
    flags |= ENEMY_FLAG.burning;
  }
  if (enemy.chillTicks > 0) {
    flags |= ENEMY_FLAG.chilled;
  }
  if (enemy.shockTicks > 0) {
    flags |= ENEMY_FLAG.shocked;
  }
  if (enemy.stun > 0) {
    flags |= ENEMY_FLAG.stunned;
  }
  if (enemy.armed) {
    flags |= ENEMY_FLAG.armed;
  }
  if (enemy.airY > 0) {
    flags |= ENEMY_FLAG.airborne;
  }
  if (enemy.attacking > 0) {
    flags |= ENEMY_FLAG.attacking;
  }
  if (enemy.windup > 0) {
    flags |= ENEMY_FLAG.windup;
  }
  if (enemy.blocked) {
    flags |= ENEMY_FLAG.blocked;
  }
  if (enemy.hopping) {
    flags |= ENEMY_FLAG.hopping;
  }
  return flags;
}

function enemyView(enemy: Enemy): EnemyView {
  return {
    id: enemy.id,
    kind: enemy.def.kind,
    x: enemy.x,
    y: enemy.y - enemy.airY,
    facing: enemy.facing,
    angle: enemy.angle,
    hp: Math.max(0, enemy.hp / enemy.maxHp),
    flags: enemyFlags(enemy),
    aimX: enemy.aimX,
    aimY: enemy.aimY,
  };
}

function turretView(world: World, turret: Turret): TurretView {
  return {
    socket: turret.socket,
    kind: turret.kind,
    level: turret.level,
    status: turret.status,
    statusTicks: turret.statusTicks,
    aim: turret.aim,
    hp: turret.hp,
    barrierHp: turret.barrierHp,
    builder: turret.builder,
    sellTicksLeft: Math.max(0, SELL_WINDOW_TICKS - (world.tick - turret.builtTick)),
  };
}

function hazardView(hazard: Hazard): HazardView {
  return {
    id: hazard.id,
    shape: hazard.shape,
    pattern: hazard.pattern,
    x: hazard.x,
    y: hazard.y,
    radius: hazard.radius,
    angle: hazard.angle,
    length: hazard.length,
    windupLeft: hazard.windupLeft,
    windupTotal: hazard.windupTotal,
    activeLeft: hazard.activeLeft,
    element: hazard.element,
  };
}

export function captureSnapshot(world: World, acks: number[]): Snapshot {
  const boss = world.boss;
  const turrets: TurretView[] = [];
  for (const turret of world.turrets) {
    if (turret) {
      turrets.push(turretView(world, turret));
    }
  }
  const events = world.events;
  world.events = [];
  return {
    tick: world.tick,
    phase: world.phase,
    phaseTicksLeft: world.phaseTicksLeft,
    wave: world.waveIndex + 1,
    waveCount: world.stage.def.waves.length,
    crystals: world.crystals,
    coreHp: world.coreHp,
    coreMaxHp: world.coreMaxHp,
    wipeTicksLeft: world.wipeTicksLeft,
    slowMotion: boss !== null && boss.state === 'dying' && boss.stateTick < 90,
    acks: [...acks],
    heroes: world.heroes.map((hero) => ({ ...hero })),
    enemies: world.enemies.map(enemyView),
    turrets,
    shots: world.shots.map((shot) => ({
      id: shot.id,
      kind: shot.kind,
      x: shot.x,
      y: shot.y,
      vx: shot.vx,
      vy: shot.vy,
      element: shot.element,
      slot: shot.slot,
      seq: shot.seq,
    })),
    hazards: world.hazards.map(hazardView),
    pickups: world.pickups.map((pickup) => ({
      id: pickup.id,
      x: pickup.x,
      y: pickup.y,
      value: pickup.value,
    })),
    boss: boss
      ? {
          boss: boss.def.id,
          x: boss.x,
          y: boss.y,
          facing: boss.facing,
          hp: boss.hp,
          maxHp: boss.maxHp,
          phase: boss.phase,
          anim: boss.anim,
          animTick: boss.stateTick,
          pose: boss.pose,
          desperation: boss.desperation,
          siphoning: boss.siphoning,
        }
      : null,
    events,
  };
}
