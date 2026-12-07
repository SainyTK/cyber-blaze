import { CHILL_SPEED_FACTOR } from '../constants/elements';
import { ENEMIES, ENEMY_SCALING, type EnemyKind } from '../constants/enemies';
import { ENEMY_HISTORY_TICKS, TICK_RATE } from '../constants/game';
import { HERO_PHYSICS } from '../constants/heroes';
import type { HeroState } from '../types/hero';
import { HERO_ACT } from '../types/hero';
import type { LaneKind } from '../types/stage';
import { distanceSquared } from '../utils/math';
import { nextInt } from '../utils/rng';
import {
  BASE_HIT,
  damageBarrier,
  damageCore,
  damageEnemy,
  damageHero,
  enemyCenterY,
  knockTurretOffline,
} from './combat';
import { type LanePosition, lanePosition, lineOfSight } from './stage-runtime';
import type { Enemy, Turret, World } from './world';
import { allocateId, emit } from './world';

const QUEUE_GAP = 3;
const BURN_INTERVAL_TICKS = 20;
const MINE_BLAST_RADIUS = 42;
const MINE_TURRET_OFFLINE_TICKS = 5 * TICK_RATE;
const SNIPER_FREEZE_TICKS = 14;
const RIFLE_SHOT_SPEED = 3.4;
const SNIPER_SHOT_SPEED = 13;
const AIR_GRAVITY = 0.3;
const scratch: LanePosition = { x: 0, y: 0, dirX: 1, dirY: 0, angle: 0, link: 'walk' };

interface LaneBarrier {
  distance: number;
  turret: Turret;
}

export function laneKindFor(kind: EnemyKind): LaneKind {
  const def = ENEMIES[kind];
  if (def.flying) {
    return 'air';
  }
  if (def.crawling) {
    return 'crawl';
  }
  return 'ground';
}

export function lanesOfKind(world: World, kind: LaneKind): number[] {
  const lanes: number[] = [];
  world.stage.lanes.forEach((lane, index) => {
    if (lane.kind === kind) {
      lanes.push(index);
    }
  });
  return lanes;
}

function placeOnLane(world: World, enemy: Enemy): void {
  lanePosition(world.stage.lanes[enemy.lane], enemy.distance, scratch);
  enemy.x = scratch.x;
  enemy.y = scratch.y;
  enemy.dirX = scratch.dirX;
  enemy.dirY = scratch.dirY;
  enemy.angle = scratch.angle;
  enemy.hopping = scratch.link === 'hop' || scratch.link === 'drop';
  if (Math.abs(scratch.dirX) > 0.2) {
    enemy.facing = scratch.dirX > 0 ? 1 : -1;
  }
}

export function spawnEnemy(world: World, kind: EnemyKind, lane: number, distance: number): Enemy {
  const def = ENEMIES[kind];
  const extraPlayers = world.playerCount - 1;
  const hpScale =
    (1 + ENEMY_SCALING.hpPerExtraPlayer * extraPlayers) *
    (1 + ENEMY_SCALING.hpPerStage * world.stageIndex);
  const hp = Math.round(def.hp * hpScale);
  const enemy: Enemy = {
    id: allocateId(world),
    def,
    lane,
    distance,
    x: 0,
    y: 0,
    dirX: 1,
    dirY: 0,
    angle: 0,
    facing: 1,
    hp,
    maxHp: hp,
    push: 0,
    airY: 0,
    airVelocity: 0,
    stun: 0,
    slowTicks: 0,
    slowFactor: 1,
    burnTicks: 0,
    burnDamage: 0,
    burnSlot: -1,
    chillTicks: 0,
    shockTicks: 0,
    shieldUp: def.frontShield,
    attackCooldown: 30 + nextInt(world.rng, 60),
    windup: 0,
    attacking: 0,
    armed: false,
    blocked: false,
    hopping: false,
    targetSlot: -1,
    aimX: 0,
    aimY: 0,
    bounty: Math.max(
      1,
      Math.round(def.bounty * (1 + ENEMY_SCALING.bountyPerExtraPlayer * extraPlayers)),
    ),
    lastHitSlot: -1,
    hitMarks: [0, 0, 0, 0],
    dead: false,
    bornTick: world.tick,
    historyX: new Float32Array(ENEMY_HISTORY_TICKS),
    historyY: new Float32Array(ENEMY_HISTORY_TICKS),
  };
  placeOnLane(world, enemy);
  world.enemies.push(enemy);
  world.stats.enemiesTotal += 1;
  return enemy;
}

function heroTargetable(hero: HeroState): boolean {
  return hero.active && hero.act !== HERO_ACT.down;
}

function findHeroInReach(
  world: World,
  enemy: Enemy,
  reach: number,
  vertical: number,
  needSight: boolean,
): HeroState | null {
  let best: HeroState | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  const eyeY = enemyCenterY(enemy);
  for (const hero of world.heroes) {
    if (!heroTargetable(hero)) {
      continue;
    }
    const heroY = hero.y - HERO_PHYSICS.height * 0.5;
    const dx = Math.abs(hero.x - enemy.x);
    const dy = Math.abs(heroY - eyeY);
    if (dx > reach || dy > vertical) {
      continue;
    }
    if (needSight && !lineOfSight(world.stage, enemy.x, eyeY, hero.x, heroY)) {
      continue;
    }
    if (dx < bestDistance) {
      bestDistance = dx;
      best = hero;
    }
  }
  return best;
}

function heroBlocksAt(world: World, enemy: Enemy, x: number, y: number): boolean {
  const half = enemy.def.halfWidth;
  for (const hero of world.heroes) {
    if (!heroTargetable(hero)) {
      continue;
    }
    const ahead = (hero.x - enemy.x) * enemy.dirX + (hero.y - enemy.y) * enemy.dirY;
    if (ahead <= 0) {
      continue;
    }
    const overlapX = Math.abs(hero.x - x) < half + HERO_PHYSICS.halfWidth;
    const overlapY = hero.y > y - enemy.def.height && hero.y - HERO_PHYSICS.height < y;
    if (overlapX && overlapY) {
      return true;
    }
  }
  return false;
}

function reachCore(world: World, enemy: Enemy): void {
  enemy.dead = true;
  world.stats.enemiesLeaked += 1;
  damageCore(world, enemy.def.coreDamage, enemy.x, enemyCenterY(enemy));
  emit(world, {
    type: 'explosion',
    kind: enemy.def.attack === 'bomb' ? 'bomb' : 'small',
    x: enemy.x,
    y: enemyCenterY(enemy),
    radius: enemy.def.attack === 'bomb' ? 40 : 16,
    element: 'none',
  });
}

function detonateMine(world: World, enemy: Enemy, barrier: Turret | null): void {
  const centerY = enemyCenterY(enemy);
  enemy.dead = true;
  world.stats.enemiesDestroyed += 1;
  emit(world, {
    type: 'explosion',
    kind: 'mine',
    x: enemy.x,
    y: centerY,
    radius: MINE_BLAST_RADIUS,
    element: 'none',
  });
  for (const hero of world.heroes) {
    if (!heroTargetable(hero)) {
      continue;
    }
    const heroY = hero.y - HERO_PHYSICS.height * 0.5;
    if (distanceSquared(enemy.x, centerY, hero.x, heroY) <= MINE_BLAST_RADIUS * MINE_BLAST_RADIUS) {
      damageHero(world, hero, enemy.def.attackDamage, enemy.x, true);
    }
  }
  for (const turret of world.turrets) {
    if (!turret || turret.kind === 'barrier' || turret.status !== 'online') {
      continue;
    }
    if (
      distanceSquared(enemy.x, centerY, turret.x, turret.y) <=
      MINE_BLAST_RADIUS * MINE_BLAST_RADIUS
    ) {
      knockTurretOffline(world, turret, MINE_TURRET_OFFLINE_TICKS);
    }
  }
  if (barrier) {
    damageBarrier(world, barrier, enemy.def.attackDamage * 3, null);
  }
}

function fireAtPoint(
  world: World,
  enemy: Enemy,
  kind: 'rifle' | 'sniper',
  targetX: number,
  targetY: number,
): void {
  const originX = enemy.x + enemy.facing * (enemy.def.halfWidth + 2);
  const originY = enemy.y - enemy.def.height * 0.62;
  const dx = targetX - originX;
  const dy = targetY - originY;
  const length = Math.hypot(dx, dy) || 1;
  const speed = kind === 'rifle' ? RIFLE_SHOT_SPEED : SNIPER_SHOT_SPEED;
  world.shots.push({
    id: allocateId(world),
    kind,
    team: 'enemy',
    slot: -1,
    seq: 0,
    x: originX,
    y: originY,
    vx: (dx / length) * speed,
    vy: (dy / length) * speed,
    gravity: 0,
    radius: kind === 'rifle' ? 2.5 : 3,
    ttl: kind === 'rifle' ? 110 : 60,
    damage: enemy.def.attackDamage,
    element: 'none',
    pierce: 0,
    splashRadius: 0,
    knockback: 0,
    heavy: kind === 'sniper',
    breaksShield: false,
    targetId: 0,
    homing: 0,
    ignoresTerrain: false,
    scorchDamage: 0,
    hitIds: [],
  });
  emit(world, {
    type: 'shotFired',
    kind,
    x: originX,
    y: originY,
    angle: Math.atan2(dy, dx),
    slot: -1,
    socket: -1,
  });
}

function resolveAttack(world: World, enemy: Enemy, barrier: Turret | null): void {
  const def = enemy.def;
  enemy.attackCooldown = def.attackCooldownTicks;
  enemy.attacking = 14;
  if (def.attack === 'mine') {
    detonateMine(world, enemy, barrier);
    return;
  }
  if (barrier && enemy.blocked && enemy.targetSlot < 0) {
    damageBarrier(world, barrier, Math.max(4, def.attackDamage), enemy);
    return;
  }
  const hero = enemy.targetSlot >= 0 ? world.heroes[enemy.targetSlot] : null;
  if (def.attack === 'rifle') {
    if (hero && heroTargetable(hero)) {
      fireAtPoint(world, enemy, 'rifle', hero.x, hero.y - HERO_PHYSICS.height * 0.5);
    }
    return;
  }
  if (def.attack === 'snipe') {
    fireAtPoint(world, enemy, 'sniper', enemy.aimX, enemy.aimY);
    return;
  }
  if (!hero || !heroTargetable(hero)) {
    return;
  }
  const reach = def.attackRange + def.halfWidth + HERO_PHYSICS.halfWidth + 4;
  const closeX = Math.abs(hero.x - enemy.x) <= reach;
  const closeY = hero.y > enemy.y - def.height - 12 && hero.y - HERO_PHYSICS.height < enemy.y + 8;
  if (closeX && closeY) {
    damageHero(world, hero, def.attackDamage, enemy.x, def.attack === 'smash');
  }
}

function beginAttack(world: World, enemy: Enemy, barrierAhead: boolean): void {
  const def = enemy.def;
  if (def.attack === 'none' || def.attack === 'bomb' || enemy.hopping) {
    return;
  }
  enemy.targetSlot = -1;
  if (def.attack === 'mine') {
    let trigger = barrierAhead;
    if (!trigger) {
      trigger = findHeroInReach(world, enemy, def.attackRange, def.attackRange, false) !== null;
    }
    if (!trigger) {
      for (const turret of world.turrets) {
        if (turret && turret.kind !== 'barrier' && turret.status === 'online') {
          const reach = def.attackRange * def.attackRange;
          if (distanceSquared(enemy.x, enemy.y, turret.x, turret.y) <= reach) {
            trigger = true;
            break;
          }
        }
      }
    }
    if (trigger) {
      enemy.armed = true;
      enemy.windup = def.attackWindupTicks;
      emit(world, { type: 'mineArmed', id: enemy.id, x: enemy.x, y: enemy.y });
    }
    return;
  }
  if (enemy.attackCooldown > 0) {
    return;
  }
  if (def.attack === 'rifle' || def.attack === 'snipe') {
    const hero = findHeroInReach(
      world,
      enemy,
      def.attackRange,
      def.attack === 'snipe' ? 150 : 56,
      true,
    );
    if (hero) {
      enemy.targetSlot = hero.slot;
      enemy.windup = def.attackWindupTicks;
      enemy.facing = hero.x >= enemy.x ? 1 : -1;
      enemy.aimX = hero.x;
      enemy.aimY = hero.y - HERO_PHYSICS.height * 0.5;
      if (def.attack === 'snipe') {
        emit(world, { type: 'sniperLock', id: enemy.id, slot: hero.slot });
      }
      return;
    }
    if (barrierAhead) {
      enemy.windup = def.attackWindupTicks;
    }
    return;
  }
  const hero = findHeroInReach(
    world,
    enemy,
    def.attackRange + def.halfWidth + HERO_PHYSICS.halfWidth,
    30,
    false,
  );
  if (hero && (hero.x - enemy.x) * enemy.facing >= -4) {
    enemy.targetSlot = hero.slot;
    enemy.windup = def.attackWindupTicks;
    return;
  }
  if (barrierAhead) {
    enemy.windup = def.attackWindupTicks;
  }
}

function stepStatuses(world: World, enemy: Enemy): void {
  if (enemy.burnTicks > 0) {
    enemy.burnTicks -= 1;
    if (enemy.burnTicks % BURN_INTERVAL_TICKS === 0) {
      damageEnemy(world, enemy, {
        ...BASE_HIT,
        damage: (enemy.burnDamage * BURN_INTERVAL_TICKS) / TICK_RATE,
        element: 'fire',
        source: 'status',
        slot: enemy.burnSlot,
        originX: enemy.x,
        ignoresShield: true,
      });
    }
  }
  if (enemy.chillTicks > 0) {
    enemy.chillTicks -= 1;
  }
  if (enemy.shockTicks > 0) {
    enemy.shockTicks -= 1;
  }
  if (enemy.slowTicks > 0) {
    enemy.slowTicks -= 1;
    if (enemy.slowTicks === 0) {
      enemy.slowFactor = 1;
    }
  }
  if (enemy.attacking > 0) {
    enemy.attacking -= 1;
  }
}

function stepEnemy(
  world: World,
  enemy: Enemy,
  aheadLimit: number,
  barrier: LaneBarrier | null,
): void {
  const def = enemy.def;
  const lane = world.stage.lanes[enemy.lane];
  stepStatuses(world, enemy);
  if (enemy.dead) {
    return;
  }
  let limit = aheadLimit;
  let barrierAhead = false;
  if (barrier && !def.flying) {
    const stop = barrier.distance - def.halfWidth;
    if (enemy.distance <= stop + 1) {
      limit = Math.min(limit, stop);
      barrierAhead = enemy.distance >= stop - 1.5;
    }
  }
  if (enemy.airVelocity !== 0 || enemy.airY > 0) {
    enemy.airY += enemy.airVelocity;
    enemy.airVelocity -= AIR_GRAVITY;
    if (enemy.airY <= 0) {
      enemy.airY = 0;
      enemy.airVelocity = 0;
      enemy.stun = Math.max(enemy.stun, 12);
    }
  }
  if (enemy.push !== 0) {
    const pushed = enemy.distance + enemy.push;
    enemy.distance = Math.max(
      0,
      enemy.push > 0 ? Math.min(pushed, Math.max(limit, enemy.distance)) : pushed,
    );
    enemy.push *= 0.8;
    if (Math.abs(enemy.push) < 0.05) {
      enemy.push = 0;
    }
  }
  enemy.blocked = barrierAhead;
  if (enemy.stun > 0 || enemy.airY > 0) {
    if (enemy.stun > 0) {
      enemy.stun -= 1;
    }
    if (!enemy.armed) {
      enemy.windup = 0;
    }
    placeOnLane(world, enemy);
    return;
  }
  if (enemy.windup > 0) {
    enemy.windup -= 1;
    if (def.attack === 'snipe' && enemy.windup > SNIPER_FREEZE_TICKS && enemy.targetSlot >= 0) {
      const hero = world.heroes[enemy.targetSlot];
      if (heroTargetable(hero)) {
        enemy.aimX = hero.x;
        enemy.aimY = hero.y - HERO_PHYSICS.height * 0.5;
        enemy.facing = hero.x >= enemy.x ? 1 : -1;
      } else {
        enemy.windup = 0;
        enemy.attackCooldown = 40;
      }
    }
    if (enemy.windup === 0 && (enemy.attackCooldown === 0 || enemy.armed)) {
      resolveAttack(world, enemy, barrierAhead && barrier ? barrier.turret : null);
    }
    placeOnLane(world, enemy);
    return;
  }
  if (enemy.attackCooldown > 0) {
    enemy.attackCooldown -= 1;
  }
  beginAttack(world, enemy, barrierAhead);
  if (enemy.windup > 0) {
    return;
  }
  let speed = def.speed / TICK_RATE;
  if (enemy.chillTicks > 0) {
    speed *= CHILL_SPEED_FACTOR;
  }
  if (enemy.slowTicks > 0) {
    speed *= enemy.slowFactor;
  }
  const next = Math.min(enemy.distance + speed, limit);
  if (next > enemy.distance) {
    let allowed = true;
    if (!def.flying && !enemy.hopping) {
      lanePosition(lane, next, scratch);
      allowed = !heroBlocksAt(world, enemy, scratch.x, scratch.y);
    }
    if (allowed) {
      enemy.distance = next;
    } else {
      enemy.blocked = true;
    }
  } else if (next < enemy.distance) {
    enemy.blocked = true;
  }
  placeOnLane(world, enemy);
  if (enemy.distance >= lane.length - 0.5) {
    reachCore(world, enemy);
  }
}

function collectBarriers(world: World): (LaneBarrier | null)[] {
  const barriers: (LaneBarrier | null)[] = world.stage.lanes.map(() => null);
  for (const turret of world.turrets) {
    if (turret?.kind !== 'barrier' || turret.status !== 'online' || turret.barrierHp <= 0) {
      continue;
    }
    const lane = world.stage.def.sockets[turret.socket].lane;
    const distance = world.stage.socketLaneDistance[turret.socket];
    const existing = barriers[lane];
    if (!existing || distance < existing.distance) {
      barriers[lane] = { distance, turret };
    }
  }
  return barriers;
}

function barrierFor(world: World, enemy: Enemy, nearest: LaneBarrier | null): LaneBarrier | null {
  if (!nearest) {
    return null;
  }
  if (enemy.distance <= nearest.distance) {
    return nearest;
  }
  let best: LaneBarrier | null = null;
  for (const turret of world.turrets) {
    if (turret?.kind !== 'barrier' || turret.status !== 'online' || turret.barrierHp <= 0) {
      continue;
    }
    if (world.stage.def.sockets[turret.socket].lane !== enemy.lane) {
      continue;
    }
    const distance = world.stage.socketLaneDistance[turret.socket];
    if (distance >= enemy.distance && (!best || distance < best.distance)) {
      best = { distance, turret };
    }
  }
  return best;
}

export function stepEnemies(world: World): void {
  const order = world.laneOrder;
  for (const lane of order) {
    lane.length = 0;
  }
  for (const enemy of world.enemies) {
    if (!enemy.dead) {
      order[enemy.lane].push(enemy);
    }
  }
  const barriers = collectBarriers(world);
  for (let laneIndex = 0; laneIndex < order.length; laneIndex += 1) {
    const lane = order[laneIndex];
    lane.sort((a, b) => b.distance - a.distance);
    let aheadLimit = Number.POSITIVE_INFINITY;
    for (const enemy of lane) {
      stepEnemy(world, enemy, aheadLimit, barrierFor(world, enemy, barriers[laneIndex]));
      if (!enemy.dead) {
        if (enemy.distance > aheadLimit) {
          enemy.distance = Math.max(0, aheadLimit);
          placeOnLane(world, enemy);
        }
        aheadLimit = enemy.distance - enemy.def.halfWidth * 2 - QUEUE_GAP;
      }
    }
  }
}

export function recordEnemyHistory(world: World): void {
  const index = world.tick % ENEMY_HISTORY_TICKS;
  for (const enemy of world.enemies) {
    enemy.historyX[index] = enemy.x;
    enemy.historyY[index] = enemy.y - enemy.airY;
  }
}

export function splitDeadCarriers(world: World): void {
  const count = world.enemies.length;
  for (let index = 0; index < count; index += 1) {
    const enemy = world.enemies[index];
    if (!enemy.dead || !enemy.def.splitInto || enemy.hp > 0) {
      continue;
    }
    for (let child = 0; child < enemy.def.splitCount; child += 1) {
      const offset = (child - (enemy.def.splitCount - 1) / 2) * 12;
      const spawned = spawnEnemy(
        world,
        enemy.def.splitInto,
        enemy.lane,
        Math.max(0, enemy.distance + offset),
      );
      spawned.stun = 10 + child * 4;
    }
  }
}

export function removeDeadEnemies(world: World): void {
  let write = 0;
  for (let read = 0; read < world.enemies.length; read += 1) {
    const enemy = world.enemies[read];
    if (!enemy.dead) {
      world.enemies[write] = enemy;
      write += 1;
    }
  }
  world.enemies.length = write;
}

export function destroyAllEnemies(world: World): void {
  for (const enemy of world.enemies) {
    if (enemy.dead) {
      continue;
    }
    enemy.dead = true;
    enemy.hp = 1;
    world.stats.enemiesDestroyed += 1;
    emit(world, {
      type: 'enemyDown',
      id: enemy.id,
      kind: enemy.def.kind,
      x: enemy.x,
      y: enemy.y - enemy.airY,
      dir: 1,
      slot: -1,
    });
  }
}
