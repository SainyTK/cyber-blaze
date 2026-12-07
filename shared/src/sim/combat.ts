import {
  BURN_DAMAGE_PER_SECOND_FRACTION,
  BURN_TICKS,
  CHILL_TICKS,
  type Element,
  SHOCK_CHAIN_COUNT,
  SHOCK_CHAIN_DAMAGE_FRACTION,
  SHOCK_CHAIN_RADIUS,
  SHOCK_STUN_TICKS,
  WEAKNESS_DAMAGE_MULTIPLIER,
  WEAKNESS_STAGGER_TICKS,
} from '../constants/elements';
import { CORE_OVERLOAD_TICKS } from '../constants/game';
import { HERO_PHYSICS } from '../constants/heroes';
import { TURRET_OFFLINE_TICKS, TURRETS } from '../constants/turrets';
import type { ExplosionKind, HitSource } from '../types/events';
import type { HeroState } from '../types/hero';
import { HERO_ACT } from '../types/hero';
import { distanceSquared } from '../utils/math';
import { nextRange } from '../utils/rng';
import type { Boss, Enemy, Turret, World } from './world';
import { allocateId, emit } from './world';

export interface EnemyHit {
  damage: number;
  element: Element;
  source: HitSource;
  slot: number;
  originX: number;
  knockback: number;
  launch: number;
  heavy: boolean;
  ignoresShield: boolean;
  breaksShield: boolean;
  stun: number;
  status: boolean;
  chain: boolean;
}

export const BASE_HIT: EnemyHit = {
  damage: 0,
  element: 'none',
  source: 'melee',
  slot: -1,
  originX: 0,
  knockback: 0,
  launch: 0,
  heavy: false,
  ignoresShield: false,
  breaksShield: false,
  stun: 0,
  status: false,
  chain: false,
};

export function enemyCenterY(enemy: Enemy): number {
  return enemy.y - enemy.airY - enemy.def.height * 0.5;
}

export function dropCrystals(world: World, x: number, y: number, value: number): void {
  if (value <= 0) {
    return;
  }
  const pieces = value <= 3 ? 1 : value <= 12 ? 2 : value <= 40 ? 3 : 6;
  let remaining = value;
  for (let piece = 0; piece < pieces; piece += 1) {
    const share = piece === pieces - 1 ? remaining : Math.max(1, Math.round(value / pieces));
    remaining -= share;
    world.pickups.push({
      id: allocateId(world),
      x,
      y,
      vx: nextRange(world.rng, -1.6, 1.6),
      vy: nextRange(world.rng, -3.6, -1.8),
      value: share,
      age: 0,
    });
  }
  emit(world, { type: 'crystalDrop', x, y, value });
}

function chainShock(world: World, origin: Enemy, hit: EnemyHit): void {
  const points: number[] = [origin.x, enemyCenterY(origin)];
  const struck: Enemy[] = [origin];
  let from = origin;
  for (let link = 0; link < SHOCK_CHAIN_COUNT; link += 1) {
    let best: Enemy | null = null;
    let bestDistance = SHOCK_CHAIN_RADIUS * SHOCK_CHAIN_RADIUS;
    for (const candidate of world.enemies) {
      if (candidate.dead || struck.includes(candidate)) {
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
    struck.push(best);
    points.push(best.x, enemyCenterY(best));
    from = best;
  }
  if (struck.length < 2) {
    return;
  }
  emit(world, { type: 'arc', points, element: 'thunder', socket: -1 });
  for (let index = 1; index < struck.length; index += 1) {
    damageEnemy(world, struck[index], {
      ...BASE_HIT,
      damage: hit.damage * SHOCK_CHAIN_DAMAGE_FRACTION,
      element: 'thunder',
      source: 'status',
      slot: hit.slot,
      originX: struck[index].x,
      stun: SHOCK_STUN_TICKS,
      ignoresShield: true,
    });
  }
}

function killEnemy(world: World, enemy: Enemy, slot: number, dir: number): void {
  enemy.dead = true;
  world.stats.enemiesDestroyed += 1;
  if (slot >= 0 && slot < world.heroStats.length) {
    world.heroStats[slot].kills += 1;
  }
  emit(world, {
    type: 'enemyDown',
    id: enemy.id,
    kind: enemy.def.kind,
    x: enemy.x,
    y: enemy.y - enemy.airY,
    dir,
    slot,
  });
  dropCrystals(world, enemy.x, enemyCenterY(enemy), enemy.bounty);
}

export function damageEnemy(world: World, enemy: Enemy, hit: EnemyHit): boolean {
  if (enemy.dead) {
    return false;
  }
  const centerY = enemyCenterY(enemy);
  const dir = enemy.x >= hit.originX ? 1 : -1;
  const attackerInFront = (hit.originX - enemy.x) * enemy.facing > 0;
  if (enemy.shieldUp && attackerInFront && !hit.ignoresShield) {
    if (hit.breaksShield) {
      enemy.shieldUp = false;
      enemy.stun = Math.max(enemy.stun, 50);
    } else {
      emit(world, {
        type: 'hit',
        target: 'enemy',
        targetId: enemy.id,
        source: hit.source,
        slot: hit.slot,
        x: enemy.x + enemy.facing * enemy.def.halfWidth,
        y: centerY,
        dir,
        damage: 0,
        element: hit.element,
        heavy: false,
        weak: false,
        blocked: true,
      });
      return false;
    }
  }
  const weak = hit.element !== 'none' && hit.element === enemy.def.weakness;
  const damage = hit.damage * (weak ? WEAKNESS_DAMAGE_MULTIPLIER : 1);
  enemy.hp -= damage;
  enemy.lastHitSlot = hit.slot;
  if (hit.slot >= 0 && hit.slot < world.heroStats.length) {
    world.heroStats[hit.slot].damageDealt += damage;
  }
  if (hit.status) {
    if (hit.element === 'fire') {
      enemy.burnTicks = BURN_TICKS;
      enemy.burnDamage = hit.damage * BURN_DAMAGE_PER_SECOND_FRACTION;
      enemy.burnSlot = hit.slot;
    } else if (hit.element === 'ice') {
      enemy.chillTicks = CHILL_TICKS;
    } else if (hit.element === 'thunder') {
      enemy.shockTicks = SHOCK_STUN_TICKS;
      enemy.stun = Math.max(enemy.stun, SHOCK_STUN_TICKS);
    }
  }
  if (hit.knockback !== 0) {
    const alongLane = Math.abs(enemy.dirX) > 0.3 ? (dir * enemy.dirX >= 0 ? 1 : -1) : -1;
    enemy.push += (alongLane * hit.knockback) / enemy.def.mass;
  }
  if (hit.launch > 0 && !enemy.def.flying && !enemy.def.crawling && !enemy.hopping) {
    enemy.airVelocity = hit.launch / Math.sqrt(enemy.def.mass);
    enemy.airY = Math.max(enemy.airY, 0.01);
    enemy.windup = 0;
  }
  if (hit.stun > 0) {
    enemy.stun = Math.max(enemy.stun, hit.stun);
  }
  emit(world, {
    type: 'hit',
    target: 'enemy',
    targetId: enemy.id,
    source: hit.source,
    slot: hit.slot,
    x: enemy.x,
    y: centerY,
    dir,
    damage,
    element: hit.element,
    heavy: hit.heavy,
    weak,
    blocked: false,
  });
  if (enemy.hp <= 0) {
    killEnemy(world, enemy, hit.slot, dir);
  } else if (hit.chain && hit.element === 'thunder') {
    chainShock(world, enemy, hit);
  }
  return true;
}

export function damageBoss(world: World, boss: Boss, hit: EnemyHit): boolean {
  if (boss.state === 'intro' || boss.state === 'shift' || boss.state === 'dying') {
    return false;
  }
  const weak = hit.element !== 'none' && hit.element === boss.def.weakness;
  const damage = hit.damage * (weak ? WEAKNESS_DAMAGE_MULTIPLIER : 1);
  boss.hp = Math.max(0, boss.hp - damage);
  if (boss.siphoning) {
    boss.siphonDamageTaken += damage;
  }
  if (weak) {
    boss.staggerMeter += damage + WEAKNESS_STAGGER_TICKS;
  }
  if (hit.slot >= 0 && hit.slot < world.heroStats.length) {
    world.heroStats[hit.slot].damageDealt += damage;
  }
  emit(world, {
    type: 'hit',
    target: 'boss',
    targetId: boss.id,
    source: hit.source,
    slot: hit.slot,
    x: boss.x + (hit.originX < boss.x ? -1 : 1) * boss.def.halfWidth * 0.5,
    y: boss.y - boss.def.height * 0.5,
    dir: hit.originX < boss.x ? 1 : -1,
    damage,
    element: hit.element,
    heavy: hit.heavy,
    weak,
    blocked: false,
  });
  return true;
}

export function damageHero(
  world: World,
  hero: HeroState,
  amount: number,
  originX: number,
  heavy: boolean,
): boolean {
  if (
    !hero.active ||
    hero.invuln > 0 ||
    hero.act === HERO_ACT.down ||
    hero.act === HERO_ACT.victory
  ) {
    return false;
  }
  if (world.phase === 'victory' || world.phase === 'coreDown') {
    return false;
  }
  const dir = hero.x >= originX ? 1 : -1;
  hero.hp = Math.max(0, hero.hp - amount);
  world.heroStats[hero.slot].damageTaken += amount;
  hero.charge = 0;
  hero.dashLeft = 0;
  hero.dashCarry = false;
  hero.comboQueued = false;
  hero.skillPhase = 0;
  hero.actTick = 0;
  hero.grounded = false;
  emit(world, {
    type: 'hit',
    target: 'hero',
    targetId: hero.slot,
    source: 'enemy',
    slot: hero.slot,
    x: hero.x,
    y: hero.y - HERO_PHYSICS.height * 0.5,
    dir,
    damage: amount,
    element: 'none',
    heavy,
    weak: false,
    blocked: false,
  });
  if (hero.hp <= 0) {
    hero.act = HERO_ACT.down;
    hero.vx = 0;
    hero.vy = -2.4;
    hero.downTicks = 0;
    hero.reviveProgress = 0;
    world.heroStats[hero.slot].downs += 1;
    world.heroOutputs[hero.slot].cues.push('down');
    return true;
  }
  hero.act = HERO_ACT.hurt;
  hero.vx = dir * (heavy ? HERO_PHYSICS.heavyKnockbackSpeed : HERO_PHYSICS.hurtKnockbackSpeed);
  hero.vy = heavy ? -HERO_PHYSICS.heavyKnockbackLift : -1.6;
  hero.invuln = HERO_PHYSICS.invulnerableTicks;
  world.heroOutputs[hero.slot].cues.push('hurt');
  return true;
}

export function damageTurret(world: World, turret: Turret, amount: number): void {
  if (turret.status !== 'online' && turret.status !== 'upgrading') {
    return;
  }
  turret.hp -= amount;
  emit(world, {
    type: 'hit',
    target: 'turret',
    targetId: turret.socket,
    source: 'enemy',
    slot: -1,
    x: turret.x,
    y: turret.y,
    dir: 1,
    damage: amount,
    element: 'none',
    heavy: false,
    weak: false,
    blocked: false,
  });
  if (turret.hp <= 0) {
    knockTurretOffline(world, turret, TURRET_OFFLINE_TICKS);
  }
}

export function knockTurretOffline(world: World, turret: Turret, ticks: number): void {
  if (turret.status === 'building') {
    return;
  }
  turret.status = 'offline';
  turret.statusTicks = ticks;
  turret.hp = 0;
  emit(world, { type: 'turretOffline', socket: turret.socket, kind: turret.kind });
}

export function damageBarrier(
  world: World,
  turret: Turret,
  amount: number,
  attacker: Enemy | null,
): void {
  if (turret.barrierHp <= 0) {
    return;
  }
  const level = TURRETS[turret.kind].levels[turret.level - 1];
  turret.barrierHp -= amount;
  emit(world, {
    type: 'hit',
    target: 'barrier',
    targetId: turret.socket,
    source: 'enemy',
    slot: -1,
    x: attacker ? attacker.x + attacker.facing * attacker.def.halfWidth : turret.x,
    y: attacker ? enemyCenterY(attacker) : turret.y,
    dir: attacker ? -attacker.facing : 1,
    damage: amount,
    element: 'none',
    heavy: false,
    weak: false,
    blocked: false,
  });
  if (attacker && level.barrierThornDamage > 0) {
    damageEnemy(world, attacker, {
      ...BASE_HIT,
      damage: level.barrierThornDamage,
      source: 'turret',
      originX: attacker.x + attacker.facing,
      ignoresShield: true,
    });
  }
  if (turret.barrierHp <= 0) {
    turret.barrierHp = 0;
    turret.barrierDownTicks = level.barrierRebootTicks;
    emit(world, { type: 'barrierDown', socket: turret.socket });
  }
}

export function damageCore(world: World, amount: number, x: number, y: number): void {
  if (world.phase === 'victory' || world.phase === 'coreDown') {
    return;
  }
  world.coreHp = Math.max(0, world.coreHp - amount);
  emit(world, {
    type: 'coreHit',
    damage: amount,
    x,
    y,
    hpFraction: world.coreHp / world.coreMaxHp,
  });
  if (world.coreHp <= 0) {
    world.phase = 'coreDown';
    world.phaseTicksLeft = CORE_OVERLOAD_TICKS;
    world.stats.endTick = world.tick;
    emit(world, { type: 'coreDown' });
  }
}

export interface Blast {
  x: number;
  y: number;
  radius: number;
  damage: number;
  element: Element;
  source: HitSource;
  slot: number;
  kind: ExplosionKind;
  knockback: number;
  launch: number;
  heavy: boolean;
  hitsFlying: boolean;
  breaksShield: boolean;
  status: boolean;
  slowTicks: number;
  slowFactor: number;
  stun: number;
}

export const BASE_BLAST: Blast = {
  x: 0,
  y: 0,
  radius: 0,
  damage: 0,
  element: 'none',
  source: 'shot',
  slot: -1,
  kind: 'small',
  knockback: 0,
  launch: 0,
  heavy: true,
  hitsFlying: true,
  breaksShield: false,
  status: false,
  slowTicks: 0,
  slowFactor: 1,
  stun: 0,
};

export function blastEnemies(world: World, blast: Blast): number {
  let struck = 0;
  emit(world, {
    type: 'explosion',
    kind: blast.kind,
    x: blast.x,
    y: blast.y,
    radius: blast.radius,
    element: blast.element,
  });
  for (const enemy of world.enemies) {
    if (enemy.dead || (enemy.def.flying && !blast.hitsFlying)) {
      continue;
    }
    const reach = blast.radius + enemy.def.halfWidth;
    if (distanceSquared(blast.x, blast.y, enemy.x, enemyCenterY(enemy)) > reach * reach) {
      continue;
    }
    if (blast.breaksShield) {
      enemy.shieldUp = false;
    }
    const applied = damageEnemy(world, enemy, {
      ...BASE_HIT,
      damage: blast.damage,
      element: blast.element,
      source: blast.source,
      slot: blast.slot,
      originX: blast.x,
      knockback: blast.knockback,
      launch: blast.launch,
      heavy: blast.heavy,
      ignoresShield: true,
      stun: blast.stun,
      status: blast.status,
    });
    if (applied) {
      struck += 1;
      if (blast.slowTicks > 0 && !enemy.dead) {
        enemy.slowTicks = Math.max(enemy.slowTicks, blast.slowTicks);
        enemy.slowFactor = Math.min(enemy.slowFactor, blast.slowFactor);
      }
    }
  }
  const boss = world.boss;
  if (boss) {
    const nearestX = Math.min(
      Math.max(blast.x, boss.x - boss.def.halfWidth),
      boss.x + boss.def.halfWidth,
    );
    const nearestY = Math.min(Math.max(blast.y, boss.y - boss.def.height), boss.y);
    if (distanceSquared(blast.x, blast.y, nearestX, nearestY) <= blast.radius * blast.radius) {
      const applied = damageBoss(world, boss, {
        ...BASE_HIT,
        damage: blast.damage,
        element: blast.element,
        source: blast.source,
        slot: blast.slot,
        originX: blast.x,
        heavy: blast.heavy,
      });
      if (applied) {
        struck += 1;
      }
    }
  }
  return struck;
}
