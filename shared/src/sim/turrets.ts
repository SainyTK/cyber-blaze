import { BUILD_REACH, SELL_WINDOW_TICKS, TICK_RATE } from '../constants/game';
import { HERO_PHYSICS } from '../constants/heroes';
import {
  TURRET_BUILD_TICKS,
  TURRET_MAX_LEVEL,
  TURRET_TURN_RATE,
  TURRET_UPGRADE_TICKS,
  TURRETS,
  type TurretKind,
  type TurretLevelDef,
} from '../constants/turrets';
import type { BuildDenyReason } from '../types/events';
import type { HeroState } from '../types/hero';
import { HERO_ACT } from '../types/hero';
import type { SocketDef, SocketMount } from '../types/stage';
import { distanceSquared, wrapAngle } from '../utils/math';
import { BASE_HIT, damageBoss, damageEnemy, enemyCenterY } from './combat';
import { type LanePosition, lanePosition, lineOfSight } from './stage-runtime';
import type { Enemy, Turret, World } from './world';
import { allocateId, emit } from './world';

const PIVOT_OFFSET = 11;
const MUZZLE_LENGTH = 10;
const MORTAR_GRAVITY = 0.22;
const PULSE_HOMING = 0.22;
const AIM_TOLERANCE = 0.22;
const scratch: LanePosition = { x: 0, y: 0, dirX: 1, dirY: 0, angle: 0, link: 'walk' };

export function mountNormal(mount: SocketMount): { x: number; y: number } {
  switch (mount) {
    case 'floor':
      return { x: 0, y: -1 };
    case 'ceiling':
      return { x: 0, y: 1 };
    case 'wallLeft':
      return { x: 1, y: 0 };
    case 'wallRight':
      return { x: -1, y: 0 };
  }
}

export function turretPivot(socket: SocketDef): { x: number; y: number } {
  const normal = mountNormal(socket.mount);
  return { x: socket.x + normal.x * PIVOT_OFFSET, y: socket.y + normal.y * PIVOT_OFFSET };
}

function restAim(mount: SocketMount): number {
  const normal = mountNormal(mount);
  return Math.atan2(normal.y, normal.x);
}

function levelOf(turret: Turret): TurretLevelDef {
  return TURRETS[turret.kind].levels[turret.level - 1];
}

function deny(world: World, slot: number, reason: BuildDenyReason): void {
  emit(world, { type: 'buildDenied', slot, reason });
}

function heroInReach(hero: HeroState, socket: SocketDef): boolean {
  if (!hero.active || hero.act === HERO_ACT.down) {
    return false;
  }
  const heroY = hero.y - HERO_PHYSICS.height * 0.5;
  return distanceSquared(hero.x, heroY, socket.x, socket.y) <= BUILD_REACH * BUILD_REACH;
}

function discountedCost(world: World, slot: number, cost: number): number {
  const derived = world.derived[slot];
  const discount = derived ? derived.buildDiscount : 0;
  return Math.max(1, Math.round(cost * (1 - discount)));
}

function buildTurret(world: World, slot: number, socketIndex: number, kind: TurretKind): void {
  const socket = world.stage.def.sockets[socketIndex];
  if (!socket) {
    return;
  }
  if (world.turrets[socketIndex]) {
    deny(world, slot, 'occupied');
    return;
  }
  if (!heroInReach(world.heroes[slot], socket)) {
    deny(world, slot, 'reach');
    return;
  }
  const level = TURRETS[kind].levels[0];
  const cost = discountedCost(world, slot, level.cost);
  if (world.crystals < cost) {
    deny(world, slot, 'crystals');
    return;
  }
  world.crystals -= cost;
  const pivot = turretPivot(socket);
  world.turrets[socketIndex] = {
    socket: socketIndex,
    kind,
    level: 1,
    status: 'building',
    statusTicks: TURRET_BUILD_TICKS,
    aim: restAim(socket.mount),
    cooldown: 20,
    hp: level.hp,
    barrierHp: level.barrierHp,
    barrierDownTicks: 0,
    builder: slot,
    builtTick: world.tick,
    spent: cost,
    x: pivot.x,
    y: pivot.y,
    muzzleX: pivot.x,
    muzzleY: pivot.y,
  };
  world.heroStats[slot].builds += 1;
  emit(world, { type: 'turretBuilt', socket: socketIndex, kind, slot });
}

function upgradeTurret(world: World, slot: number, socketIndex: number): void {
  const turret = world.turrets[socketIndex];
  const socket = world.stage.def.sockets[socketIndex];
  if (!turret || !socket || turret.status !== 'online') {
    return;
  }
  if (turret.level >= TURRET_MAX_LEVEL) {
    deny(world, slot, 'maxLevel');
    return;
  }
  if (!heroInReach(world.heroes[slot], socket)) {
    deny(world, slot, 'reach');
    return;
  }
  const next = TURRETS[turret.kind].levels[turret.level];
  const cost = discountedCost(world, slot, next.cost);
  if (world.crystals < cost) {
    deny(world, slot, 'crystals');
    return;
  }
  world.crystals -= cost;
  turret.level += 1;
  turret.spent += cost;
  turret.status = 'upgrading';
  turret.statusTicks = TURRET_UPGRADE_TICKS;
  turret.hp = next.hp;
  turret.barrierHp = next.barrierHp;
  turret.barrierDownTicks = 0;
  world.heroStats[slot].builds += 1;
  emit(world, {
    type: 'turretUpgraded',
    socket: socketIndex,
    kind: turret.kind,
    level: turret.level,
    slot,
  });
}

function sellTurret(world: World, slot: number, socketIndex: number): void {
  const turret = world.turrets[socketIndex];
  if (!turret) {
    return;
  }
  if (turret.builder !== slot) {
    deny(world, slot, 'notBuilder');
    return;
  }
  if (world.tick - turret.builtTick > SELL_WINDOW_TICKS) {
    deny(world, slot, 'windowClosed');
    return;
  }
  world.crystals += turret.spent;
  world.turrets[socketIndex] = null;
  emit(world, { type: 'turretSold', socket: socketIndex, kind: turret.kind, slot });
}

export function applyBuildCommands(world: World): void {
  for (const queued of world.buildQueue) {
    const hero = world.heroes[queued.slot];
    if (!hero?.active) {
      continue;
    }
    const command = queued.command;
    if (command.type === 'build') {
      buildTurret(world, queued.slot, command.socket, command.kind);
    } else if (command.type === 'upgrade') {
      upgradeTurret(world, queued.slot, command.socket);
    } else {
      sellTurret(world, queued.slot, command.socket);
    }
  }
  world.buildQueue.length = 0;
}

function pickTarget(
  world: World,
  turret: Turret,
  level: TurretLevelDef,
  needSight: boolean,
): Enemy | null {
  const def = TURRETS[turret.kind];
  const rangeSquared = level.range * level.range;
  const minSquared = level.minRange * level.minRange;
  let best: Enemy | null = null;
  let bestRemaining = Number.POSITIVE_INFINITY;
  for (const enemy of world.enemies) {
    if (enemy.dead) {
      continue;
    }
    if (enemy.def.flying ? !def.hitsAir : !def.hitsGround) {
      continue;
    }
    const centerY = enemyCenterY(enemy);
    const distance = distanceSquared(turret.x, turret.y, enemy.x, centerY);
    if (distance > rangeSquared || distance < minSquared) {
      continue;
    }
    const remaining = world.stage.lanes[enemy.lane].length - enemy.distance;
    if (remaining >= bestRemaining) {
      continue;
    }
    if (needSight && !lineOfSight(world.stage, turret.x, turret.y, enemy.x, centerY)) {
      continue;
    }
    bestRemaining = remaining;
    best = enemy;
  }
  return best;
}

function bossInRange(world: World, turret: Turret, level: TurretLevelDef): boolean {
  const boss = world.boss;
  if (!boss || boss.state === 'intro' || boss.state === 'dying') {
    return false;
  }
  if (boss.def.hover > 0 && !TURRETS[turret.kind].hitsAir) {
    return false;
  }
  const centerY = boss.y - boss.def.height * 0.5;
  const distance = distanceSquared(turret.x, turret.y, boss.x, centerY);
  return distance <= level.range * level.range && distance >= level.minRange * level.minRange;
}

function enemyVelocity(enemy: Enemy): { x: number; y: number } {
  if (enemy.blocked || enemy.stun > 0 || enemy.windup > 0 || enemy.airY > 0) {
    return { x: 0, y: 0 };
  }
  const speed = (enemy.def.speed / TICK_RATE) * (enemy.slowTicks > 0 ? enemy.slowFactor : 1);
  return { x: enemy.dirX * speed, y: enemy.dirY * speed };
}

function turnToward(turret: Turret, desired: number): boolean {
  const difference = wrapAngle(desired - turret.aim);
  if (Math.abs(difference) <= TURRET_TURN_RATE) {
    turret.aim = desired;
  } else {
    turret.aim = wrapAngle(turret.aim + Math.sign(difference) * TURRET_TURN_RATE);
  }
  turret.muzzleX = turret.x + Math.cos(turret.aim) * MUZZLE_LENGTH;
  turret.muzzleY = turret.y + Math.sin(turret.aim) * MUZZLE_LENGTH;
  return Math.abs(wrapAngle(desired - turret.aim)) <= AIM_TOLERANCE;
}

function firePulse(world: World, turret: Turret, level: TurretLevelDef): void {
  const enemy = pickTarget(world, turret, level, true);
  const speed = level.projectileSpeed / TICK_RATE;
  let targetX: number;
  let targetY: number;
  let targetId = 0;
  if (enemy) {
    const velocity = enemyVelocity(enemy);
    const centerY = enemyCenterY(enemy);
    const lead = Math.hypot(enemy.x - turret.x, centerY - turret.y) / speed;
    targetX = enemy.x + velocity.x * lead;
    targetY = centerY + velocity.y * lead;
    targetId = enemy.id;
  } else if (world.boss && bossInRange(world, turret, level)) {
    targetX = world.boss.x;
    targetY = world.boss.y - world.boss.def.height * 0.5;
    targetId = world.boss.id;
  } else {
    return;
  }
  const aligned = turnToward(turret, Math.atan2(targetY - turret.y, targetX - turret.x));
  if (!aligned || turret.cooldown > 0) {
    return;
  }
  turret.cooldown = level.cooldownTicks;
  world.shots.push({
    id: allocateId(world),
    kind: 'pulse',
    team: 'turret',
    slot: -1,
    seq: turret.socket,
    x: turret.muzzleX,
    y: turret.muzzleY,
    vx: Math.cos(turret.aim) * speed,
    vy: Math.sin(turret.aim) * speed,
    gravity: 0,
    radius: 3,
    ttl: Math.ceil(level.range / speed) + 24,
    damage: level.damage,
    element: 'none',
    pierce: 0,
    splashRadius: 0,
    knockback: 0.3,
    heavy: false,
    breaksShield: false,
    targetId,
    homing: PULSE_HOMING,
    ignoresTerrain: false,
    scorchDamage: 0,
    hitIds: [],
  });
  emit(world, {
    type: 'shotFired',
    kind: 'pulse',
    x: turret.muzzleX,
    y: turret.muzzleY,
    angle: turret.aim,
    slot: -1,
    socket: turret.socket,
  });
}

function fireMortar(world: World, turret: Turret, level: TurretLevelDef): void {
  const enemy = pickTarget(world, turret, level, false);
  let targetX: number;
  let targetY: number;
  let flight: number;
  if (enemy) {
    const direct = Math.hypot(enemy.x - turret.x, enemy.y - turret.y);
    flight = Math.min(88, Math.max(38, Math.round(direct / 2.6)));
    const velocity = enemyVelocity(enemy);
    const travel = Math.hypot(velocity.x, velocity.y) * flight;
    const lane = world.stage.lanes[enemy.lane];
    lanePosition(lane, Math.min(lane.length, enemy.distance + travel), scratch);
    targetX = scratch.x;
    targetY = scratch.y;
  } else if (world.boss && bossInRange(world, turret, level)) {
    targetX = world.boss.x;
    targetY = world.boss.y;
    flight = Math.min(
      88,
      Math.max(38, Math.round(Math.hypot(targetX - turret.x, targetY - turret.y) / 2.6)),
    );
  } else {
    return;
  }
  const vx = (targetX - turret.x) / flight;
  const vy = (targetY - turret.y - 0.5 * MORTAR_GRAVITY * flight * flight) / flight;
  const aligned = turnToward(turret, Math.atan2(vy, vx));
  if (!aligned || turret.cooldown > 0) {
    return;
  }
  turret.cooldown = level.cooldownTicks;
  const launchVx = (targetX - turret.muzzleX) / flight;
  const launchVy = (targetY - turret.muzzleY - 0.5 * MORTAR_GRAVITY * flight * flight) / flight;
  world.shots.push({
    id: allocateId(world),
    kind: 'mortar',
    team: 'turret',
    slot: -1,
    seq: turret.socket,
    x: turret.muzzleX,
    y: turret.muzzleY,
    vx: launchVx,
    vy: launchVy,
    gravity: MORTAR_GRAVITY,
    radius: 4,
    ttl: flight,
    damage: level.damage,
    element: 'none',
    pierce: 0,
    splashRadius: level.splashRadius,
    knockback: 1.6,
    heavy: true,
    breaksShield: false,
    targetId: 0,
    homing: 0,
    ignoresTerrain: true,
    scorchDamage: level.scorchDamagePerSecond,
    hitIds: [],
  });
  emit(world, {
    type: 'shotFired',
    kind: 'mortar',
    x: turret.muzzleX,
    y: turret.muzzleY,
    angle: turret.aim,
    slot: -1,
    socket: turret.socket,
  });
}

function fireCoil(world: World, turret: Turret, level: TurretLevelDef): void {
  if (turret.cooldown > 0) {
    return;
  }
  const first = pickTarget(world, turret, level, false);
  const points: number[] = [turret.x, turret.y - 6];
  if (!first) {
    const boss = world.boss;
    if (boss && bossInRange(world, turret, level)) {
      turret.cooldown = level.cooldownTicks;
      points.push(boss.x, boss.y - boss.def.height * 0.5);
      emit(world, { type: 'arc', points, element: 'thunder', socket: turret.socket });
      damageBoss(world, boss, {
        ...BASE_HIT,
        damage: level.damage,
        source: 'turret',
        originX: turret.x,
      });
    }
    return;
  }
  turret.cooldown = level.cooldownTicks;
  const chain: Enemy[] = [first];
  let from = first;
  while (chain.length < level.chainCount) {
    let best: Enemy | null = null;
    let bestDistance = level.chainRadius * level.chainRadius;
    for (const candidate of world.enemies) {
      if (candidate.dead || chain.includes(candidate)) {
        continue;
      }
      const distance = distanceSquared(
        from.x,
        enemyCenterY(from),
        candidate.x,
        enemyCenterY(candidate),
      );
      if (distance < bestDistance) {
        bestDistance = distance;
        best = candidate;
      }
    }
    if (!best) {
      break;
    }
    chain.push(best);
    from = best;
  }
  let damage = level.damage;
  for (const enemy of chain) {
    points.push(enemy.x, enemyCenterY(enemy));
    enemy.slowTicks = Math.max(enemy.slowTicks, level.slowTicks);
    enemy.slowFactor = Math.min(enemy.slowFactor, level.slowFactor);
    damageEnemy(world, enemy, {
      ...BASE_HIT,
      damage,
      element: 'thunder',
      source: 'turret',
      originX: enemy.x,
      ignoresShield: true,
      stun: 3,
    });
    damage *= 0.88;
  }
  emit(world, { type: 'arc', points, element: 'thunder', socket: turret.socket });
}

function stepStatus(world: World, turret: Turret): void {
  const level = levelOf(turret);
  if (turret.status !== 'online') {
    turret.statusTicks -= 1;
    if (turret.statusTicks <= 0) {
      turret.status = 'online';
      turret.statusTicks = 0;
      turret.hp = level.hp;
      emit(world, { type: 'turretOnline', socket: turret.socket, kind: turret.kind });
    }
    return;
  }
  if (turret.barrierDownTicks > 0) {
    turret.barrierDownTicks -= 1;
    if (turret.barrierDownTicks === 0) {
      turret.barrierHp = level.barrierHp;
      emit(world, { type: 'barrierUp', socket: turret.socket });
    }
  }
}

export function stepTurrets(world: World): void {
  for (const turret of world.turrets) {
    if (!turret) {
      continue;
    }
    stepStatus(world, turret);
    if (turret.status !== 'online') {
      continue;
    }
    if (turret.cooldown > 0) {
      turret.cooldown -= 1;
    }
    const level = levelOf(turret);
    if (turret.kind === 'pulse') {
      firePulse(world, turret, level);
    } else if (turret.kind === 'mortar') {
      fireMortar(world, turret, level);
    } else if (turret.kind === 'coil') {
      fireCoil(world, turret, level);
    }
  }
}
