import { HERO_PHYSICS } from '../constants/heroes';
import type { HeroState } from '../types/hero';
import { HERO_ACT } from '../types/hero';
import { BUTTON } from '../types/input';
import { enemyCenterY } from './combat';
import type { World } from './world';

const ENGAGE_RANGE = 260;
const MELEE_RANGE = 34;
const SHOOT_RANGE = 150;
const HOME_RADIUS = 70;

function reviveTarget(world: World, hero: HeroState): HeroState | null {
  for (const other of world.heroes) {
    if (other.active && other.slot !== hero.slot && other.act === HERO_ACT.down) {
      return other;
    }
  }
  return null;
}

export function botButtons(world: World, slot: number): number {
  const hero = world.heroes[slot];
  if (!hero.active || hero.act === HERO_ACT.down) {
    return 0;
  }
  let buttons = 0;
  const fallen = reviveTarget(world, hero);
  if (fallen) {
    const gap = fallen.x - hero.x;
    if (Math.abs(gap) > 10) {
      buttons |= gap > 0 ? BUTTON.right : BUTTON.left;
    }
    return buttons;
  }
  let targetX = 0;
  let targetY = 0;
  let found = false;
  let bestDistance = ENGAGE_RANGE;
  for (const enemy of world.enemies) {
    if (enemy.dead) {
      continue;
    }
    const centerY = enemyCenterY(enemy);
    if (Math.abs(centerY - (hero.y - HERO_PHYSICS.height * 0.5)) > 70) {
      continue;
    }
    const distance = Math.abs(enemy.x - hero.x);
    if (distance < bestDistance) {
      bestDistance = distance;
      targetX = enemy.x;
      targetY = centerY;
      found = true;
    }
  }
  const boss = world.boss;
  if (!found && boss && Math.abs(boss.x - hero.x) < ENGAGE_RANGE * 1.5) {
    targetX = boss.x;
    targetY = boss.y - boss.def.height * 0.5;
    bestDistance = Math.max(0, Math.abs(boss.x - hero.x) - boss.def.halfWidth);
    found = true;
  }
  if (!found) {
    const spawn = world.stage.def.heroSpawns[slot % world.stage.def.heroSpawns.length];
    const gap = spawn.x - hero.x;
    if (Math.abs(gap) > HOME_RADIUS) {
      buttons |= gap > 0 ? BUTTON.right : BUTTON.left;
    }
    return buttons;
  }
  const direction = targetX >= hero.x ? BUTTON.right : BUTTON.left;
  if (bestDistance > MELEE_RANGE) {
    buttons |= direction;
    if (bestDistance < SHOOT_RANGE && world.tick % 14 < 2) {
      buttons |= BUTTON.shoot;
    }
  } else {
    if ((targetX >= hero.x ? 1 : -1) !== hero.facing) {
      buttons |= direction;
    }
    if (world.tick % 9 < 4) {
      buttons |= BUTTON.attack;
    }
  }
  if (targetY < hero.y - HERO_PHYSICS.height - 12 && hero.grounded && world.tick % 40 < 8) {
    buttons |= BUTTON.jump;
  }
  if (hero.wallDir !== 0 && hero.grounded && world.tick % 30 < 10) {
    buttons |= BUTTON.jump;
  }
  if (hero.cooldown1 === 0 && hero.energy > 40 && bestDistance < 80 && world.tick % 50 === 0) {
    buttons |= BUTTON.skill1;
  }
  return buttons;
}
