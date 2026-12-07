import {
  CORE_HEAL_PER_SECOND,
  CORE_HEAL_RADIUS,
  ENEMY_HISTORY_TICKS,
  REVIVE_HEALTH_FRACTION,
  REVIVE_RADIUS,
  REVIVE_TICKS,
  SQUAD_WIPE_CORE_COST_FRACTION,
  SQUAD_WIPE_RESPAWN_TICKS,
  TICK_SECONDS,
} from '../constants/game';
import { HERO_PHYSICS } from '../constants/heroes';
import type { HeroState } from '../types/hero';
import { HERO_ACT } from '../types/hero';
import { distanceSquared, type Rect, rectsOverlap } from '../utils/math';
import {
  BASE_BLAST,
  BASE_HIT,
  blastEnemies,
  damageBoss,
  damageCore,
  damageEnemy,
  enemyCenterY,
} from './combat';
import { activeMelee, type HeroDerived, placeHero, stepHero } from './hero';
import { deflectEnemyShots, spawnHeroShot } from './shots';
import type { Enemy, World } from './world';
import { emit } from './world';

const REEL_MAX_TARGETS = 5;
const REEL_STUN_TICKS = 90;
const MAELSTROM_SLOW_TICKS = 60;
const MAELSTROM_SLOW_FACTOR = 0.5;
const bodyRect: Rect = { x: 0, y: 0, w: 0, h: 0 };

function enemyRect(enemy: Enemy): Rect {
  bodyRect.x = enemy.x - enemy.def.halfWidth;
  bodyRect.y = enemy.y - enemy.airY - enemy.def.height;
  bodyRect.w = enemy.def.halfWidth * 2;
  bodyRect.h = enemy.def.height;
  return bodyRect;
}

function rewoundRect(world: World, enemy: Enemy, viewTick: number): Rect {
  const age = world.tick - viewTick;
  if (viewTick <= 0 || age <= 0 || age >= ENEMY_HISTORY_TICKS || enemy.bornTick > viewTick) {
    return enemyRect(enemy);
  }
  const index = viewTick % ENEMY_HISTORY_TICKS;
  bodyRect.x = enemy.historyX[index] - enemy.def.halfWidth;
  bodyRect.y = enemy.historyY[index] - enemy.def.height;
  bodyRect.w = enemy.def.halfWidth * 2;
  bodyRect.h = enemy.def.height;
  return bodyRect;
}

function resolveMelee(world: World, hero: HeroState, derived: HeroDerived, viewTick: number): void {
  const melee = activeMelee(hero, derived);
  if (!melee) {
    return;
  }
  const chip = derived.loadout.chip;
  const element = melee.isSkill ? chip : 'none';
  for (const enemy of world.enemies) {
    if (enemy.dead || enemy.hitMarks[hero.slot] === hero.swingId) {
      continue;
    }
    if (!rectsOverlap(melee.rect, rewoundRect(world, enemy, viewTick))) {
      continue;
    }
    enemy.hitMarks[hero.slot] = hero.swingId;
    const applied = damageEnemy(world, enemy, {
      ...BASE_HIT,
      damage: melee.damage,
      element,
      source: melee.isSkill ? 'skill' : 'melee',
      slot: hero.slot,
      originX: hero.x - hero.facing * 4,
      knockback: melee.knockback,
      launch: melee.launch,
      heavy: melee.heavy,
      ignoresShield: melee.ignoresShield,
      breaksShield: melee.breaksShield,
      stun: melee.heavy ? 16 : 8,
      status: melee.isSkill && chip !== 'none',
    });
    if (applied) {
      hero.energy = Math.min(HERO_PHYSICS.energyMax, hero.energy + HERO_PHYSICS.energyPerMeleeHit);
    }
  }
  const boss = world.boss;
  if (boss && boss.hitMarks[hero.slot] !== hero.swingId) {
    bodyRect.x = boss.x - boss.def.halfWidth;
    bodyRect.y = boss.y - boss.def.height;
    bodyRect.w = boss.def.halfWidth * 2;
    bodyRect.h = boss.def.height;
    if (rectsOverlap(melee.rect, bodyRect)) {
      boss.hitMarks[hero.slot] = hero.swingId;
      const applied = damageBoss(world, boss, {
        ...BASE_HIT,
        damage: melee.damage,
        element,
        source: melee.isSkill ? 'skill' : 'melee',
        slot: hero.slot,
        originX: hero.x,
        heavy: melee.heavy,
      });
      if (applied) {
        hero.energy = Math.min(
          HERO_PHYSICS.energyMax,
          hero.energy + HERO_PHYSICS.energyPerMeleeHit,
        );
      }
    }
  }
  deflectEnemyShots(world, melee.rect);
}

function reel(world: World, hero: HeroState, derived: HeroDerived): void {
  const skill = derived.def.skills[0];
  const left = hero.facing === 1 ? hero.x : hero.x - skill.reach;
  const reach: Rect = { x: left, y: hero.y - 120, w: skill.reach, h: 128 };
  const caught = world.enemies
    .filter((enemy) => !enemy.dead && rectsOverlap(reach, enemyRect(enemy)))
    .sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))
    .slice(0, REEL_MAX_TARGETS);
  const chip = derived.loadout.chip;
  for (const enemy of caught) {
    const flying = enemy.def.flying;
    damageEnemy(world, enemy, {
      ...BASE_HIT,
      damage: skill.damage * derived.skillScale[0] * (flying ? 2 : 1),
      element: chip,
      source: 'skill',
      slot: hero.slot,
      originX: hero.x,
      knockback: flying ? 0 : -3.4,
      heavy: true,
      breaksShield: true,
      stun: REEL_STUN_TICKS,
      status: chip !== 'none',
    });
  }
  const boss = world.boss;
  if (boss) {
    const bossRect: Rect = {
      x: boss.x - boss.def.halfWidth,
      y: boss.y - boss.def.height,
      w: boss.def.halfWidth * 2,
      h: boss.def.height,
    };
    if (rectsOverlap(reach, bossRect)) {
      damageBoss(world, boss, {
        ...BASE_HIT,
        damage: skill.damage * derived.skillScale[0],
        element: chip,
        source: 'skill',
        slot: hero.slot,
        originX: hero.x,
        heavy: true,
      });
    }
  }
}

function maelstrom(world: World, hero: HeroState, derived: HeroDerived): void {
  const skill = derived.def.skills[1];
  const chip = derived.loadout.chip;
  const centerY = hero.y - HERO_PHYSICS.height * 0.5;
  for (const enemy of world.enemies) {
    if (enemy.dead) {
      continue;
    }
    const reach = skill.radius + enemy.def.halfWidth;
    if (distanceSquared(hero.x, centerY, enemy.x, enemyCenterY(enemy)) > reach * reach) {
      continue;
    }
    const applied = damageEnemy(world, enemy, {
      ...BASE_HIT,
      damage: skill.damage * derived.skillScale[1],
      element: chip,
      source: 'skill',
      slot: hero.slot,
      originX: hero.x,
      knockback: -1.5,
      ignoresShield: true,
      stun: 4,
      status: chip !== 'none',
    });
    if (applied && !enemy.dead) {
      enemy.slowTicks = Math.max(enemy.slowTicks, MAELSTROM_SLOW_TICKS);
      enemy.slowFactor = Math.min(enemy.slowFactor, MAELSTROM_SLOW_FACTOR);
    }
  }
  const boss = world.boss;
  if (
    boss &&
    Math.abs(boss.x - hero.x) < skill.radius + boss.def.halfWidth &&
    Math.abs(boss.y - hero.y) < boss.def.height
  ) {
    damageBoss(world, boss, {
      ...BASE_HIT,
      damage: skill.damage * derived.skillScale[1],
      element: chip,
      source: 'skill',
      slot: hero.slot,
      originX: hero.x,
    });
  }
}

function landingBlast(world: World, hero: HeroState, derived: HeroDerived, launch: number): void {
  const skill = derived.def.skills[1];
  const chip = derived.loadout.chip;
  blastEnemies(world, {
    ...BASE_BLAST,
    x: hero.x,
    y: hero.y - 8,
    radius: skill.radius,
    damage: skill.damage * derived.skillScale[1],
    element: chip,
    source: 'skill',
    slot: hero.slot,
    kind: 'skill',
    knockback: 3,
    launch,
    breaksShield: true,
    status: chip !== 'none',
    stun: 20,
  });
}

function resolveSkillTriggers(world: World, hero: HeroState, derived: HeroDerived): void {
  const output = world.heroOutputs[hero.slot];
  for (const trigger of output.skillTriggers) {
    const skill = derived.def.skills[trigger.index];
    if (skill.id === 'reel') {
      reel(world, hero, derived);
    } else if (skill.id === 'maelstrom') {
      maelstrom(world, hero, derived);
    } else if (skill.id === 'skybreak') {
      landingBlast(world, hero, derived, 3);
    } else if (skill.id === 'vaultBreaker') {
      landingBlast(world, hero, derived, 5.6);
    }
  }
  output.skillTriggers.length = 0;
}

export function stepSquad(world: World, buttons: number[], viewTicks: number[]): void {
  for (const hero of world.heroes) {
    const derived = world.derived[hero.slot];
    if (!hero.active || !derived) {
      continue;
    }
    const output = world.heroOutputs[hero.slot];
    stepHero(hero, derived, buttons[hero.slot] ?? 0, world.stage, output);
    if (hero.y > world.stage.height + 32) {
      const spawn = world.stage.def.heroSpawns[hero.slot % world.stage.def.heroSpawns.length];
      placeHero(hero, spawn.x, spawn.y);
    }
    for (const intent of output.shots) {
      spawnHeroShot(world, hero, derived, intent);
    }
    output.shots.length = 0;
    resolveSkillTriggers(world, hero, derived);
    resolveMelee(world, hero, derived, viewTicks[hero.slot] ?? 0);
  }
}

function reviveHero(world: World, hero: HeroState, by: number): void {
  hero.hp = Math.max(1, Math.round(hero.maxHp * REVIVE_HEALTH_FRACTION));
  hero.invuln = HERO_PHYSICS.reviveInvulnerableTicks;
  hero.act = HERO_ACT.idle;
  hero.actTick = 0;
  hero.reviveProgress = 0;
  hero.downTicks = 0;
  world.heroOutputs[hero.slot].cues.push('revive');
  if (by >= 0) {
    world.heroStats[by].revives += 1;
  }
}

function healNearCore(world: World, hero: HeroState): void {
  if (hero.hp >= hero.maxHp || world.coreHp <= 0) {
    return;
  }
  const core = world.stage.def.core;
  if (distanceSquared(hero.x, hero.y, core.x, core.y) <= CORE_HEAL_RADIUS * CORE_HEAL_RADIUS) {
    hero.hp = Math.min(hero.maxHp, hero.hp + CORE_HEAL_PER_SECOND * TICK_SECONDS);
  }
}

export function stepRevives(world: World): void {
  let active = 0;
  let down = 0;
  for (const hero of world.heroes) {
    if (!hero.active) {
      continue;
    }
    active += 1;
    if (hero.act !== HERO_ACT.down) {
      healNearCore(world, hero);
      continue;
    }
    down += 1;
    let helper = -1;
    for (const other of world.heroes) {
      if (!other.active || other.act === HERO_ACT.down || other.slot === hero.slot) {
        continue;
      }
      if (distanceSquared(other.x, other.y, hero.x, hero.y) <= REVIVE_RADIUS * REVIVE_RADIUS) {
        helper = other.slot;
        break;
      }
    }
    if (helper >= 0) {
      hero.reviveProgress += 1;
      if (hero.reviveProgress % 20 === 1) {
        emit(world, { type: 'reviveProgress', slot: hero.slot, by: helper });
      }
      if (hero.reviveProgress >= REVIVE_TICKS) {
        reviveHero(world, hero, helper);
        down -= 1;
      }
    } else if (hero.reviveProgress > 0) {
      hero.reviveProgress = Math.max(0, hero.reviveProgress - 2);
    }
  }
  if (world.phase === 'victory' || world.phase === 'coreDown') {
    return;
  }
  if (active > 0 && down === active) {
    if (world.wipeTicksLeft === 0) {
      world.wipeTicksLeft = SQUAD_WIPE_RESPAWN_TICKS;
      emit(world, { type: 'squadWipe' });
      return;
    }
    world.wipeTicksLeft -= 1;
    if (world.wipeTicksLeft === 0) {
      const core = world.stage.def.core;
      damageCore(world, world.coreMaxHp * SQUAD_WIPE_CORE_COST_FRACTION, core.x, core.y - 30);
      for (const hero of world.heroes) {
        if (!hero.active) {
          continue;
        }
        const spawn = world.stage.def.heroSpawns[hero.slot % world.stage.def.heroSpawns.length];
        placeHero(hero, spawn.x, spawn.y);
        hero.hp = Math.round(hero.maxHp * 0.7);
        hero.invuln = HERO_PHYSICS.reviveInvulnerableTicks;
        world.heroOutputs[hero.slot].cues.push('respawn');
      }
      emit(world, { type: 'squadRespawn' });
    }
  } else {
    world.wipeTicksLeft = 0;
  }
}

export function flushHeroCues(world: World): void {
  for (const hero of world.heroes) {
    const output = world.heroOutputs[hero.slot];
    for (const cue of output.cues) {
      emit(world, {
        type: 'heroCue',
        slot: hero.slot,
        cue,
        x: hero.x,
        y: hero.y,
        facing: hero.facing,
      });
    }
    output.cues.length = 0;
  }
}
