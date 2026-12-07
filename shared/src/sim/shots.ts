import type { Element } from '../constants/elements';
import { HERO_PHYSICS } from '../constants/heroes';
import { SCORCH_TICKS } from '../constants/turrets';
import type { HeroShotIntent, HeroState } from '../types/hero';
import { HERO_ACT } from '../types/hero';
import { circleOverlapsRect, type Rect } from '../utils/math';
import {
  BASE_BLAST,
  BASE_HIT,
  blastEnemies,
  damageBoss,
  damageEnemy,
  damageHero,
  enemyCenterY,
} from './combat';
import { spawnScorch } from './hazards';
import type { HeroDerived } from './hero';
import { solidAtPoint } from './stage-runtime';
import type { Shot, World } from './world';
import { allocateId, emit } from './world';

const GRENADE_GRAVITY = 0.25;
const ROUND_SPEED = 8.4;
const SNARE_SLOW_TICKS = 180;
const SNARE_SLOW_FACTOR = 0.4;
const bodyRect: Rect = { x: 0, y: 0, w: 0, h: 0 };

export interface HeroShotProfile {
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
}

export function heroShotProfile(derived: HeroDerived, intent: HeroShotIntent): HeroShotProfile {
  const def = derived.def;
  const chip = derived.loadout.chip;
  if (intent.kind === 'grenade') {
    const skill = def.skills[1];
    return {
      vx: intent.dir * 4.2,
      vy: -3.6,
      gravity: GRENADE_GRAVITY,
      radius: 4,
      ttl: 120,
      damage: skill.damage * derived.skillScale[1],
      element: chip,
      pierce: 0,
      splashRadius: skill.radius,
      knockback: 3,
      heavy: true,
      breaksShield: true,
    };
  }
  if (intent.kind === 'heroRound') {
    const skill = def.skills[0];
    return {
      vx: intent.dir * ROUND_SPEED,
      vy: 0,
      gravity: 0,
      radius: 3,
      ttl: Math.ceil(skill.reach / ROUND_SPEED),
      damage: skill.damage * derived.skillScale[0],
      element: 'none',
      pierce: 3,
      splashRadius: 0,
      knockback: 1,
      heavy: false,
      breaksShield: false,
    };
  }
  const shotDef =
    intent.kind === 'heroCharge2'
      ? def.chargedShot2
      : intent.kind === 'heroCharge1'
        ? def.chargedShot1
        : def.shot;
  const charged = intent.kind === 'heroCharge2';
  return {
    vx: intent.dir * shotDef.speed,
    vy: 0,
    gravity: shotDef.gravity,
    radius: shotDef.radius,
    ttl: shotDef.lifeTicks,
    damage: shotDef.damage * derived.shotScale,
    element: intent.kind === 'heroShot' ? 'none' : chip,
    pierce: shotDef.pierce,
    splashRadius: shotDef.splashRadius,
    knockback: shotDef.knockback,
    heavy: charged,
    breaksShield: charged,
  };
}

export function spawnHeroShot(
  world: World,
  hero: HeroState,
  derived: HeroDerived,
  intent: HeroShotIntent,
): void {
  const profile = heroShotProfile(derived, intent);
  world.shots.push({
    id: allocateId(world),
    kind: intent.kind,
    team: 'hero',
    slot: hero.slot,
    seq: intent.seq,
    x: intent.x,
    y: intent.y,
    vx: profile.vx,
    vy: profile.vy,
    gravity: profile.gravity,
    radius: profile.radius,
    ttl: profile.ttl,
    damage: profile.damage,
    element: profile.element,
    pierce: profile.pierce,
    splashRadius: profile.splashRadius,
    knockback: profile.knockback,
    heavy: profile.heavy,
    breaksShield: profile.breaksShield,
    targetId: 0,
    homing: 0,
    ignoresTerrain: false,
    scorchDamage: 0,
    hitIds: [],
  });
  emit(world, {
    type: 'shotFired',
    kind: intent.kind,
    x: intent.x,
    y: intent.y,
    angle: intent.dir === 1 ? 0 : Math.PI,
    slot: hero.slot,
    socket: -1,
  });
}

function burst(world: World, shot: Shot): void {
  if (shot.team === 'enemy') {
    emit(world, {
      type: 'explosion',
      kind: 'small',
      x: shot.x,
      y: shot.y,
      radius: shot.splashRadius,
      element: 'none',
    });
    return;
  }
  const snare = shot.kind === 'heroCharge2' && shot.knockback < 0;
  blastEnemies(world, {
    ...BASE_BLAST,
    x: shot.x,
    y: shot.y,
    radius: shot.splashRadius,
    damage: shot.damage,
    element: shot.element,
    source: shot.team === 'turret' ? 'turret' : shot.kind === 'grenade' ? 'skill' : 'shot',
    slot: shot.slot,
    kind: shot.kind === 'mortar' ? 'mortar' : shot.kind === 'grenade' ? 'skill' : 'small',
    knockback: shot.knockback,
    heavy: shot.heavy,
    hitsFlying: shot.kind !== 'mortar',
    breaksShield: shot.breaksShield,
    status: shot.team === 'hero' && shot.element !== 'none',
    slowTicks: snare ? SNARE_SLOW_TICKS : 0,
    slowFactor: snare ? SNARE_SLOW_FACTOR : 1,
  });
  if (shot.scorchDamage > 0) {
    spawnScorch(world, shot.x, shot.y, shot.splashRadius * 0.85, shot.scorchDamage, SCORCH_TICKS);
  }
}

function steer(world: World, shot: Shot): void {
  if (shot.homing <= 0 || shot.targetId === 0) {
    return;
  }
  let targetX = 0;
  let targetY = 0;
  let found = false;
  const boss = world.boss;
  if (boss && boss.id === shot.targetId) {
    targetX = boss.x;
    targetY = boss.y - boss.def.height * 0.5;
    found = true;
  } else {
    for (const enemy of world.enemies) {
      if (enemy.id === shot.targetId && !enemy.dead) {
        targetX = enemy.x;
        targetY = enemyCenterY(enemy);
        found = true;
        break;
      }
    }
  }
  if (!found) {
    shot.targetId = 0;
    return;
  }
  const speed = Math.hypot(shot.vx, shot.vy);
  const dx = targetX - shot.x;
  const dy = targetY - shot.y;
  const length = Math.hypot(dx, dy) || 1;
  const vx = shot.vx + ((dx / length) * speed - shot.vx) * shot.homing;
  const vy = shot.vy + ((dy / length) * speed - shot.vy) * shot.homing;
  const adjusted = Math.hypot(vx, vy) || 1;
  shot.vx = (vx / adjusted) * speed;
  shot.vy = (vy / adjusted) * speed;
}

function hitEnemies(world: World, shot: Shot): boolean {
  for (const enemy of world.enemies) {
    if (enemy.dead || shot.hitIds.includes(enemy.id)) {
      continue;
    }
    bodyRect.x = enemy.x - enemy.def.halfWidth;
    bodyRect.y = enemy.y - enemy.airY - enemy.def.height;
    bodyRect.w = enemy.def.halfWidth * 2;
    bodyRect.h = enemy.def.height;
    if (!circleOverlapsRect(shot.x, shot.y, shot.radius, bodyRect)) {
      continue;
    }
    if (shot.splashRadius > 0) {
      burst(world, shot);
      return true;
    }
    const applied = damageEnemy(world, enemy, {
      ...BASE_HIT,
      damage: shot.damage,
      element: shot.element,
      source: shot.team === 'turret' ? 'turret' : 'shot',
      slot: shot.slot,
      originX: shot.x - shot.vx * 4,
      knockback: shot.knockback,
      heavy: shot.heavy,
      breaksShield: shot.breaksShield,
      stun: shot.heavy ? 8 : 2,
      status: shot.team === 'hero' && shot.element !== 'none',
      chain: shot.team === 'hero' && shot.kind === 'heroCharge2',
    });
    if (applied && shot.team === 'hero') {
      const hero = world.heroes[shot.slot];
      hero.energy = Math.min(HERO_PHYSICS.energyMax, hero.energy + HERO_PHYSICS.energyPerShotHit);
    }
    if (!applied || shot.pierce <= 0) {
      return true;
    }
    shot.pierce -= 1;
    shot.hitIds.push(enemy.id);
  }
  const boss = world.boss;
  if (boss && !shot.hitIds.includes(boss.id)) {
    bodyRect.x = boss.x - boss.def.halfWidth;
    bodyRect.y = boss.y - boss.def.height;
    bodyRect.w = boss.def.halfWidth * 2;
    bodyRect.h = boss.def.height;
    if (circleOverlapsRect(shot.x, shot.y, shot.radius, bodyRect)) {
      if (shot.splashRadius > 0) {
        burst(world, shot);
        return true;
      }
      const applied = damageBoss(world, boss, {
        ...BASE_HIT,
        damage: shot.damage,
        element: shot.element,
        source: shot.team === 'turret' ? 'turret' : 'shot',
        slot: shot.slot,
        originX: shot.x - shot.vx * 4,
        heavy: shot.heavy,
      });
      if (applied && shot.team === 'hero') {
        const hero = world.heroes[shot.slot];
        hero.energy = Math.min(HERO_PHYSICS.energyMax, hero.energy + HERO_PHYSICS.energyPerShotHit);
      }
      if (!applied || shot.pierce <= 0) {
        return true;
      }
      shot.pierce -= 1;
      shot.hitIds.push(boss.id);
    }
  }
  return false;
}

function hitHeroes(world: World, shot: Shot): boolean {
  for (const hero of world.heroes) {
    if (!hero.active || hero.act === HERO_ACT.down) {
      continue;
    }
    bodyRect.x = hero.x - HERO_PHYSICS.halfWidth;
    bodyRect.y = hero.y - HERO_PHYSICS.height;
    bodyRect.w = HERO_PHYSICS.halfWidth * 2;
    bodyRect.h = HERO_PHYSICS.height;
    if (!circleOverlapsRect(shot.x, shot.y, shot.radius, bodyRect)) {
      continue;
    }
    if (hero.invuln > 0) {
      continue;
    }
    damageHero(world, hero, shot.damage, shot.x - shot.vx * 4, shot.heavy);
    return true;
  }
  return false;
}

function stepShot(world: World, shot: Shot): boolean {
  steer(world, shot);
  shot.vy += shot.gravity;
  const steps = Math.max(1, Math.ceil(Math.hypot(shot.vx, shot.vy) / 6));
  for (let step = 0; step < steps; step += 1) {
    shot.x += shot.vx / steps;
    shot.y += shot.vy / steps;
    if (!shot.ignoresTerrain && solidAtPoint(world.stage, shot.x, shot.y)) {
      if (shot.splashRadius > 0) {
        burst(world, shot);
      }
      return true;
    }
    if (shot.kind !== 'mortar') {
      const consumed = shot.team === 'enemy' ? hitHeroes(world, shot) : hitEnemies(world, shot);
      if (consumed) {
        return true;
      }
    }
  }
  shot.ttl -= 1;
  if (shot.ttl <= 0) {
    if (shot.splashRadius > 0 && (shot.kind === 'mortar' || shot.kind === 'grenade')) {
      burst(world, shot);
    }
    return true;
  }
  return shot.x < -40 || shot.x > world.stage.width + 40 || shot.y > world.stage.height + 40;
}

export function stepShots(world: World): void {
  let write = 0;
  const count = world.shots.length;
  for (let read = 0; read < count; read += 1) {
    const shot = world.shots[read];
    if (shot.ttl > 0 && !stepShot(world, shot)) {
      world.shots[write] = shot;
      write += 1;
    }
  }
  for (let read = count; read < world.shots.length; read += 1) {
    world.shots[write] = world.shots[read];
    write += 1;
  }
  world.shots.length = write;
}

export function deflectEnemyShots(world: World, rect: Rect): void {
  for (const shot of world.shots) {
    if (shot.team !== 'enemy' || shot.kind === 'sniper' || shot.ttl <= 0) {
      continue;
    }
    if (circleOverlapsRect(shot.x, shot.y, shot.radius + 2, rect)) {
      shot.ttl = 0;
    }
  }
}
