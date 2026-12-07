import { HERO_PHYSICS } from '../../constants/heroes';
import type { HeroState } from '../../types/hero';
import { HERO_ACT } from '../../types/hero';
import type { HeroDerived } from './derived';

export function createHeroState(
  slot: number,
  derived: HeroDerived,
  x: number,
  y: number,
): HeroState {
  return {
    slot,
    active: true,
    x,
    y,
    vx: 0,
    vy: 0,
    facing: 1,
    act: HERO_ACT.fall,
    actTick: 0,
    grounded: false,
    wallDir: 0,
    coyote: 0,
    jumpBuffer: 0,
    dashLeft: 0,
    dashCooldown: 0,
    dashCarry: false,
    airDashReady: true,
    wallKickLock: 0,
    dropThrough: 0,
    comboQueued: false,
    swingId: 0,
    charge: 0,
    shotCooldown: 0,
    shotSeq: 0,
    shootPose: 0,
    hp: derived.maxHp,
    maxHp: derived.maxHp,
    invuln: HERO_PHYSICS.reviveInvulnerableTicks,
    energy: HERO_PHYSICS.energyMax * 0.5,
    cooldown1: 0,
    cooldown2: 0,
    reviveProgress: 0,
    downTicks: 0,
    skillPhase: 0,
    prevButtons: 0,
  };
}

export function createInactiveHeroState(slot: number): HeroState {
  return {
    slot,
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    facing: 1,
    act: HERO_ACT.idle,
    actTick: 0,
    grounded: false,
    wallDir: 0,
    coyote: 0,
    jumpBuffer: 0,
    dashLeft: 0,
    dashCooldown: 0,
    dashCarry: false,
    airDashReady: true,
    wallKickLock: 0,
    dropThrough: 0,
    comboQueued: false,
    swingId: 0,
    charge: 0,
    shotCooldown: 0,
    shotSeq: 0,
    shootPose: 0,
    hp: 0,
    maxHp: 1,
    invuln: 0,
    energy: 0,
    cooldown1: 0,
    cooldown2: 0,
    reviveProgress: 0,
    downTicks: 0,
    skillPhase: 0,
    prevButtons: 0,
  };
}

export function placeHero(hero: HeroState, x: number, y: number): void {
  hero.x = x;
  hero.y = y;
  hero.vx = 0;
  hero.vy = 0;
  hero.act = HERO_ACT.fall;
  hero.actTick = 0;
  hero.grounded = false;
  hero.dashLeft = 0;
  hero.dashCarry = false;
  hero.charge = 0;
  hero.comboQueued = false;
  hero.skillPhase = 0;
  hero.reviveProgress = 0;
  hero.downTicks = 0;
}
