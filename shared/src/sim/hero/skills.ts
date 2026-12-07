import { HERO_PHYSICS } from '../../constants/heroes';
import type { HeroState, HeroStepOutput } from '../../types/hero';
import { HERO_ACT } from '../../types/hero';
import type { HeroDerived } from './derived';

const SKILL_RECOVERY_TICKS = 14;
const SKILL_TIMEOUT_TICKS = 110;

export interface SkillMotion {
  finished: boolean;
  gravity: boolean;
}

function fireIntent(
  hero: HeroState,
  derived: HeroDerived,
  kind: 'heroRound' | 'grenade',
  out: HeroStepOutput,
): void {
  hero.shotSeq += 1;
  out.shots.push({
    kind,
    x: hero.x + hero.facing * derived.def.muzzle.x,
    y: hero.y + derived.def.muzzle.y,
    dir: hero.facing,
    seq: hero.shotSeq,
  });
}

function landingImpact(hero: HeroState, index: 0 | 1, out: HeroStepOutput): void {
  hero.skillPhase = 2;
  hero.actTick = 0;
  hero.vx = 0;
  out.skillTriggers.push({ index, phase: 1 });
  out.cues.push('skillImpact');
}

export function stepSkillMotion(
  hero: HeroState,
  derived: HeroDerived,
  moveDir: number,
  out: HeroStepOutput,
): SkillMotion {
  const index: 0 | 1 = hero.act === HERO_ACT.skill1 ? 0 : 1;
  const skill = derived.def.skills[index];
  const tick = hero.actTick;
  const motion: SkillMotion = { finished: false, gravity: true };
  switch (skill.id) {
    case 'galeRush':
    case 'lanceDrive': {
      hero.vx = (hero.facing * skill.reach) / skill.durationTicks;
      hero.vy = 0;
      hero.invuln = Math.max(hero.invuln, 3);
      motion.gravity = false;
      motion.finished = tick >= skill.durationTicks;
      break;
    }
    case 'skybreak': {
      hero.invuln = Math.max(hero.invuln, 3);
      if (hero.skillPhase === 0) {
        hero.vy = -6.4 + tick * 0.34;
        hero.vx = hero.facing * 1.2;
        motion.gravity = false;
        if (tick >= 16) {
          hero.skillPhase = 1;
        }
      } else if (hero.skillPhase === 1) {
        hero.vy = 9.5;
        hero.vx = hero.facing * 0.6;
        motion.gravity = false;
        if (hero.grounded) {
          landingImpact(hero, index, out);
        } else if (tick >= SKILL_TIMEOUT_TICKS) {
          motion.finished = true;
        }
      } else {
        hero.vx = 0;
        motion.finished = tick >= SKILL_RECOVERY_TICKS;
      }
      break;
    }
    case 'vaultBreaker': {
      if (hero.skillPhase === 0) {
        if (tick === 0) {
          hero.vy = -6.6;
          hero.grounded = false;
        }
        hero.vx = hero.facing * 2.7;
        if (hero.vy > 0) {
          hero.vy += HERO_PHYSICS.gravity * 0.6;
        }
        if (tick > 4 && hero.grounded) {
          landingImpact(hero, index, out);
        } else if (tick >= SKILL_TIMEOUT_TICKS) {
          motion.finished = true;
        }
      } else {
        hero.vx = 0;
        motion.finished = tick >= SKILL_RECOVERY_TICKS;
      }
      break;
    }
    case 'suppressor': {
      if (hero.grounded) {
        hero.vx = 0;
      }
      if (moveDir !== 0) {
        hero.facing = moveDir > 0 ? 1 : -1;
      }
      if (tick >= 6 && (tick - 6) % 4 === 0) {
        fireIntent(hero, derived, 'heroRound', out);
      }
      motion.finished = tick >= skill.durationTicks;
      break;
    }
    case 'shrapnelCharge': {
      if (hero.grounded) {
        hero.vx = 0;
      }
      if (tick === 8) {
        fireIntent(hero, derived, 'grenade', out);
      }
      motion.finished = tick >= skill.durationTicks;
      break;
    }
    case 'reel': {
      if (hero.grounded) {
        hero.vx = 0;
      }
      if (tick === 8) {
        out.skillTriggers.push({ index, phase: 1 });
        out.cues.push('skillImpact');
      }
      motion.finished = tick >= skill.durationTicks;
      break;
    }
    case 'maelstrom': {
      hero.vx = moveDir * derived.runSpeed * 0.5;
      if (tick % 10 === 5) {
        out.skillTriggers.push({ index, phase: 1 + Math.floor(tick / 10) });
      }
      motion.finished = tick >= skill.durationTicks;
      break;
    }
  }
  return motion;
}
