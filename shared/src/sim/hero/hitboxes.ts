import type { MeleeMoveDef, SkillId } from '../../constants/heroes';
import { HERO_PHYSICS } from '../../constants/heroes';
import type { HeroState } from '../../types/hero';
import { HERO_ACT } from '../../types/hero';
import type { Rect } from '../../utils/math';
import type { HeroDerived } from './derived';

export interface ActiveMelee {
  rect: Rect;
  damage: number;
  knockback: number;
  launch: number;
  heavy: boolean;
  ignoresShield: boolean;
  breaksShield: boolean;
  isSkill: boolean;
}

export function meleeMoveFor(hero: HeroState, derived: HeroDerived): MeleeMoveDef | null {
  switch (hero.act) {
    case HERO_ACT.attack1:
      return derived.def.combo[0];
    case HERO_ACT.attack2:
      return derived.def.combo[1];
    case HERO_ACT.attack3:
      return derived.def.combo[2];
    case HERO_ACT.airSlash:
      return derived.def.airSlash;
    case HERO_ACT.dashSlash:
      return derived.def.dashSlash;
    default:
      return null;
  }
}

export function meleeMoveTicks(move: MeleeMoveDef): number {
  return move.startupTicks + move.activeTicks + move.recoveryTicks;
}

function facingRect(hero: HeroState, x: number, y: number, w: number, h: number): Rect {
  const left = hero.facing === 1 ? hero.x + x : hero.x - x - w;
  return { x: left, y: hero.y + y, w, h };
}

function skillMelee(hero: HeroState, derived: HeroDerived, index: 0 | 1): ActiveMelee | null {
  const skill = derived.def.skills[index];
  const damage = skill.damage * derived.skillScale[index];
  const id: SkillId = skill.id;
  if (id === 'galeRush') {
    return {
      rect: facingRect(hero, -22, -HERO_PHYSICS.height - 6, 52, HERO_PHYSICS.height + 10),
      damage,
      knockback: 2.4,
      launch: 0,
      heavy: true,
      ignoresShield: true,
      breaksShield: false,
      isSkill: true,
    };
  }
  if (id === 'lanceDrive') {
    return {
      rect: facingRect(hero, 0, -HERO_PHYSICS.height, 70, HERO_PHYSICS.height),
      damage,
      knockback: 7.5,
      launch: 0,
      heavy: true,
      ignoresShield: false,
      breaksShield: true,
      isSkill: true,
    };
  }
  if (id === 'skybreak' && hero.skillPhase === 0) {
    return {
      rect: facingRect(hero, -10, -HERO_PHYSICS.height - 26, 50, HERO_PHYSICS.height + 30),
      damage: damage * 0.5,
      knockback: 1,
      launch: 5.6,
      heavy: true,
      ignoresShield: false,
      breaksShield: true,
      isSkill: true,
    };
  }
  return null;
}

export function activeMelee(hero: HeroState, derived: HeroDerived): ActiveMelee | null {
  if (hero.act === HERO_ACT.skill1) {
    return skillMelee(hero, derived, 0);
  }
  if (hero.act === HERO_ACT.skill2) {
    return skillMelee(hero, derived, 1);
  }
  const move = meleeMoveFor(hero, derived);
  if (!move) {
    return null;
  }
  if (hero.actTick < move.startupTicks || hero.actTick >= move.startupTicks + move.activeTicks) {
    return null;
  }
  return {
    rect: facingRect(hero, move.box.x, move.box.y, move.box.w, move.box.h),
    damage: move.damage * derived.meleeScale,
    knockback: move.knockback,
    launch: move.launch,
    heavy: move.heavy,
    ignoresShield: false,
    breaksShield: false,
    isSkill: false,
  };
}

export function heroBodyRect(hero: HeroState): Rect {
  return {
    x: hero.x - HERO_PHYSICS.halfWidth,
    y: hero.y - HERO_PHYSICS.height,
    w: HERO_PHYSICS.halfWidth * 2,
    h: HERO_PHYSICS.height,
  };
}
