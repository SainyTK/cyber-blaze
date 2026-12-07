import { CRYSTAL_MAGNET_RADIUS, CRYSTAL_PICKUP_RADIUS } from '../constants/game';
import { HERO_PHYSICS } from '../constants/heroes';
import type { HeroState } from '../types/hero';
import { HERO_ACT } from '../types/hero';
import { solidAtPoint } from './stage-runtime';
import type { Pickup, World } from './world';
import { emit } from './world';

const POP_TICKS = 16;
const HOMING_ANYWHERE_TICKS = 150;
const POP_GRAVITY = 0.22;
const MAGNET_ACCELERATION = 0.55;
const MAGNET_MAX_SPEED = 6.5;

function nearestCollector(world: World, pickup: Pickup): HeroState | null {
  let best: HeroState | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const hero of world.heroes) {
    if (!hero.active || hero.act === HERO_ACT.down) {
      continue;
    }
    const dx = hero.x - pickup.x;
    const dy = hero.y - HERO_PHYSICS.height * 0.5 - pickup.y;
    const distance = dx * dx + dy * dy;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = hero;
    }
  }
  return best;
}

function stepPickup(world: World, pickup: Pickup): boolean {
  pickup.age += 1;
  const hero = nearestCollector(world, pickup);
  if (pickup.age <= POP_TICKS || !hero) {
    pickup.vy += POP_GRAVITY;
    const nextX = pickup.x + pickup.vx;
    const nextY = pickup.y + pickup.vy;
    if (solidAtPoint(world.stage, nextX, pickup.y)) {
      pickup.vx = -pickup.vx * 0.5;
    } else {
      pickup.x = nextX;
    }
    if (solidAtPoint(world.stage, pickup.x, nextY)) {
      pickup.vy = pickup.vy > 0 ? -pickup.vy * 0.35 : 0;
      pickup.vx *= 0.7;
    } else {
      pickup.y = nextY;
    }
    return false;
  }
  const targetY = hero.y - HERO_PHYSICS.height * 0.5;
  const dx = hero.x - pickup.x;
  const dy = targetY - pickup.y;
  const distance = Math.hypot(dx, dy) || 1;
  if (distance <= CRYSTAL_PICKUP_RADIUS) {
    world.crystals += pickup.value;
    world.heroStats[hero.slot].crystals += pickup.value;
    hero.energy = Math.min(
      HERO_PHYSICS.energyMax,
      hero.energy + HERO_PHYSICS.energyPerCrystal * pickup.value,
    );
    emit(world, {
      type: 'crystalPickup',
      slot: hero.slot,
      x: pickup.x,
      y: pickup.y,
      value: pickup.value,
    });
    return true;
  }
  if (distance > CRYSTAL_MAGNET_RADIUS && pickup.age < HOMING_ANYWHERE_TICKS) {
    pickup.vx *= 0.9;
    pickup.vy = Math.min(pickup.vy + POP_GRAVITY, 3);
    if (!solidAtPoint(world.stage, pickup.x, pickup.y + pickup.vy)) {
      pickup.y += pickup.vy;
    } else {
      pickup.vy = 0;
    }
    return false;
  }
  pickup.vx += (dx / distance) * MAGNET_ACCELERATION;
  pickup.vy += (dy / distance) * MAGNET_ACCELERATION;
  const speed = Math.hypot(pickup.vx, pickup.vy);
  const limit = Math.min(MAGNET_MAX_SPEED, 2.5 + pickup.age * 0.03);
  if (speed > limit) {
    pickup.vx = (pickup.vx / speed) * limit;
    pickup.vy = (pickup.vy / speed) * limit;
  }
  const towardX = (dx / distance) * speed;
  const towardY = (dy / distance) * speed;
  pickup.vx += (towardX - pickup.vx) * 0.2;
  pickup.vy += (towardY - pickup.vy) * 0.2;
  pickup.x += pickup.vx;
  pickup.y += pickup.vy;
  return false;
}

export function stepPickups(world: World): void {
  let write = 0;
  for (let read = 0; read < world.pickups.length; read += 1) {
    const pickup = world.pickups[read];
    if (!stepPickup(world, pickup)) {
      world.pickups[write] = pickup;
      write += 1;
    }
  }
  world.pickups.length = write;
}
