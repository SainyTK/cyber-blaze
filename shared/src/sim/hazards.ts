import type { Element } from '../constants/elements';
import { HERO_PHYSICS } from '../constants/heroes';
import type { HeroState } from '../types/hero';
import { HERO_ACT } from '../types/hero';
import type { HazardView } from '../types/snapshot';
import { distanceSquared, segmentDistanceSquared } from '../utils/math';
import { BASE_HIT, damageCore, damageEnemy, damageHero, damageTurret } from './combat';
import { solidAtPoint } from './stage-runtime';
import type { Hazard, World } from './world';
import { allocateId, emit } from './world';

const STRIKE_LINGER_TICKS = 14;
const WAVE_HALF_WIDTH = 9;
const CORE_HIT_RADIUS = 34;
const TURRET_BEAM_DAMAGE_FACTOR = 3;

function baseHazard(world: World, pattern: HazardView['pattern'], x: number, y: number): Hazard {
  return {
    id: allocateId(world),
    shape: 'circle',
    pattern,
    x,
    y,
    radius: 0,
    angle: 0,
    length: 0,
    windupLeft: 0,
    windupTotal: 0,
    activeLeft: STRIKE_LINGER_TICKS,
    damage: 0,
    element: 'none',
    heavy: true,
    hitsHeroes: true,
    hitsEnemies: false,
    hitsTurrets: false,
    hitsCore: false,
    intervalTicks: 0,
    velocityX: 0,
    sweepPerTick: 0,
    shockwaveSpeed: 0,
    slot: -1,
    struck: false,
    heroCooldowns: [0, 0, 0, 0],
  };
}

export interface StrikeOptions {
  pattern: HazardView['pattern'];
  x: number;
  y: number;
  radius: number;
  windupTicks: number;
  damage: number;
  hitsTurrets: boolean;
  hitsCore: boolean;
  shockwaveSpeed: number;
}

export function spawnStrike(world: World, options: StrikeOptions): Hazard {
  const hazard = baseHazard(world, options.pattern, options.x, options.y);
  hazard.radius = options.radius;
  hazard.windupLeft = options.windupTicks;
  hazard.windupTotal = options.windupTicks;
  hazard.damage = options.damage;
  hazard.hitsTurrets = options.hitsTurrets;
  hazard.hitsCore = options.hitsCore;
  hazard.shockwaveSpeed = options.shockwaveSpeed;
  world.hazards.push(hazard);
  return hazard;
}

export interface BeamOptions {
  x: number;
  y: number;
  angle: number;
  length: number;
  width: number;
  windupTicks: number;
  activeTicks: number;
  damage: number;
  sweepRadians: number;
}

export function spawnBeam(world: World, options: BeamOptions): Hazard {
  const hazard = baseHazard(world, 'beam', options.x, options.y);
  hazard.shape = 'beam';
  hazard.angle = options.angle;
  hazard.length = options.length;
  hazard.radius = options.width * 0.5;
  hazard.windupLeft = options.windupTicks;
  hazard.windupTotal = options.windupTicks;
  hazard.activeLeft = options.activeTicks;
  hazard.damage = options.damage;
  hazard.hitsTurrets = true;
  hazard.hitsCore = true;
  hazard.intervalTicks = 24;
  hazard.sweepPerTick = options.activeTicks > 0 ? options.sweepRadians / options.activeTicks : 0;
  world.hazards.push(hazard);
  return hazard;
}

export function spawnWave(
  world: World,
  x: number,
  y: number,
  velocityX: number,
  height: number,
  damage: number,
  delayTicks: number,
): Hazard {
  const hazard = baseHazard(world, 'shockwave', x, y);
  hazard.shape = 'wave';
  hazard.radius = height;
  hazard.velocityX = velocityX;
  hazard.windupLeft = delayTicks;
  hazard.windupTotal = delayTicks;
  hazard.activeLeft = 150;
  hazard.damage = damage;
  hazard.heavy = false;
  world.hazards.push(hazard);
  return hazard;
}

export function spawnScorch(
  world: World,
  x: number,
  y: number,
  radius: number,
  damagePerSecond: number,
  ticks: number,
): void {
  const hazard = baseHazard(world, 'scorch', x, y);
  hazard.radius = radius;
  hazard.activeLeft = ticks;
  hazard.damage = damagePerSecond / 3;
  hazard.element = 'fire' satisfies Element;
  hazard.hitsHeroes = false;
  hazard.hitsEnemies = true;
  hazard.intervalTicks = 20;
  hazard.struck = true;
  world.hazards.push(hazard);
  emit(world, { type: 'scorch', x, y, radius, ticks });
}

function heroCenterY(hero: HeroState): number {
  return hero.y - HERO_PHYSICS.height * 0.5;
}

function heroVulnerable(hero: HeroState): boolean {
  return hero.active && hero.act !== HERO_ACT.down;
}

function strikeCircle(world: World, hazard: Hazard): void {
  hazard.struck = true;
  const reach = hazard.radius * hazard.radius;
  emit(world, {
    type: 'bossStrike',
    pattern:
      hazard.pattern === 'mine' || hazard.pattern === 'scorch' || hazard.pattern === 'sniper'
        ? 'slam'
        : hazard.pattern,
    x: hazard.x,
    y: hazard.y,
  });
  if (hazard.hitsHeroes) {
    for (const hero of world.heroes) {
      if (
        heroVulnerable(hero) &&
        distanceSquared(hazard.x, hazard.y, hero.x, heroCenterY(hero)) <= reach
      ) {
        damageHero(world, hero, hazard.damage, hazard.x, hazard.heavy);
      }
    }
  }
  if (hazard.hitsTurrets) {
    for (const turret of world.turrets) {
      if (turret && distanceSquared(hazard.x, hazard.y, turret.x, turret.y) <= reach) {
        damageTurret(world, turret, hazard.damage * 6);
      }
    }
  }
  if (hazard.hitsCore) {
    const core = world.stage.def.core;
    const coreReach = hazard.radius + CORE_HIT_RADIUS;
    if (distanceSquared(hazard.x, hazard.y, core.x, core.y - 30) <= coreReach * coreReach) {
      damageCore(world, hazard.damage * 0.4, core.x, core.y - 30);
    }
  }
  if (hazard.shockwaveSpeed > 0) {
    spawnWave(world, hazard.x, hazard.y, hazard.shockwaveSpeed, 18, hazard.damage * 0.7, 0);
    spawnWave(world, hazard.x, hazard.y, -hazard.shockwaveSpeed, 18, hazard.damage * 0.7, 0);
  }
}

function stepScorch(world: World, hazard: Hazard): void {
  if (hazard.activeLeft % hazard.intervalTicks !== 0) {
    return;
  }
  const reach = hazard.radius;
  for (const enemy of world.enemies) {
    if (enemy.dead || enemy.def.flying) {
      continue;
    }
    const span = reach + enemy.def.halfWidth;
    if (Math.abs(enemy.x - hazard.x) <= span && Math.abs(enemy.y - hazard.y) <= 26) {
      damageEnemy(world, enemy, {
        ...BASE_HIT,
        damage: hazard.damage,
        element: 'fire',
        source: 'turret',
        originX: enemy.x,
        ignoresShield: true,
      });
    }
  }
}

function stepBeam(world: World, hazard: Hazard): void {
  hazard.angle += hazard.sweepPerTick;
  const endX = hazard.x + Math.cos(hazard.angle) * hazard.length;
  const endY = hazard.y + Math.sin(hazard.angle) * hazard.length;
  const reach = hazard.radius + HERO_PHYSICS.halfWidth + 4;
  for (const hero of world.heroes) {
    if (hazard.heroCooldowns[hero.slot] > 0) {
      hazard.heroCooldowns[hero.slot] -= 1;
      continue;
    }
    if (!heroVulnerable(hero)) {
      continue;
    }
    if (
      segmentDistanceSquared(hero.x, heroCenterY(hero), hazard.x, hazard.y, endX, endY) <=
      reach * reach
    ) {
      if (damageHero(world, hero, hazard.damage, hazard.x, true)) {
        hazard.heroCooldowns[hero.slot] = hazard.intervalTicks;
      }
    }
  }
  if (hazard.hitsTurrets && !hazard.struck) {
    for (const turret of world.turrets) {
      if (
        turret &&
        segmentDistanceSquared(turret.x, turret.y, hazard.x, hazard.y, endX, endY) <=
          (hazard.radius + 8) ** 2
      ) {
        damageTurret(world, turret, hazard.damage * TURRET_BEAM_DAMAGE_FACTOR);
      }
    }
  }
  hazard.struck = hazard.sweepPerTick === 0;
  if (hazard.hitsCore && hazard.activeLeft % 12 === 0) {
    const core = world.stage.def.core;
    const distance = segmentDistanceSquared(core.x, core.y - 30, hazard.x, hazard.y, endX, endY);
    if (distance <= (hazard.radius + CORE_HIT_RADIUS) ** 2) {
      damageCore(world, hazard.damage * 0.12, core.x, core.y - 30);
    }
  }
}

function stepWave(world: World, hazard: Hazard): boolean {
  hazard.x += hazard.velocityX;
  if (
    solidAtPoint(world.stage, hazard.x, hazard.y - 4) ||
    !solidAtPoint(world.stage, hazard.x, hazard.y + 6)
  ) {
    return true;
  }
  for (const hero of world.heroes) {
    if (hazard.heroCooldowns[hero.slot] > 0 || !heroVulnerable(hero)) {
      continue;
    }
    const overlapX = Math.abs(hero.x - hazard.x) <= WAVE_HALF_WIDTH + HERO_PHYSICS.halfWidth;
    const overlapY = hero.y > hazard.y - hazard.radius && hero.y - HERO_PHYSICS.height < hazard.y;
    if (
      overlapX &&
      overlapY &&
      damageHero(world, hero, hazard.damage, hazard.x - hazard.velocityX, false)
    ) {
      hazard.heroCooldowns[hero.slot] = 1;
    }
  }
  return false;
}

function stepHazard(world: World, hazard: Hazard): boolean {
  if (hazard.windupLeft > 0) {
    hazard.windupLeft -= 1;
    if (hazard.windupLeft > 0) {
      return false;
    }
    if (hazard.shape === 'circle') {
      strikeCircle(world, hazard);
    }
    return false;
  }
  if (hazard.shape === 'circle' && !hazard.struck) {
    strikeCircle(world, hazard);
  }
  hazard.activeLeft -= 1;
  if (hazard.pattern === 'scorch') {
    stepScorch(world, hazard);
  } else if (hazard.shape === 'beam') {
    stepBeam(world, hazard);
  } else if (hazard.shape === 'wave' && stepWave(world, hazard)) {
    return true;
  }
  return hazard.activeLeft <= 0;
}

export function stepHazards(world: World): void {
  let write = 0;
  const count = world.hazards.length;
  for (let read = 0; read < count; read += 1) {
    const hazard = world.hazards[read];
    if (!stepHazard(world, hazard)) {
      world.hazards[write] = hazard;
      write += 1;
    }
  }
  for (let read = count; read < world.hazards.length; read += 1) {
    world.hazards[write] = world.hazards[read];
    write += 1;
  }
  world.hazards.length = write;
}

export function clearBossHazards(world: World): void {
  world.hazards = world.hazards.filter((hazard) => hazard.pattern === 'scorch');
}
