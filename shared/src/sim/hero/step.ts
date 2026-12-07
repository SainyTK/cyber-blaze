import { TICK_SECONDS } from '../../constants/game';
import { HERO_PHYSICS } from '../../constants/heroes';
import type { HeroAct, HeroShotKind, HeroState, HeroStepOutput } from '../../types/hero';
import { HERO_ACT } from '../../types/hero';
import { BUTTON } from '../../types/input';
import type { StageRuntime } from '../stage-runtime';
import type { HeroDerived } from './derived';
import { meleeMoveFor, meleeMoveTicks } from './hitboxes';
import { moveHero, standingOnOneWay } from './physics';
import { stepSkillMotion } from './skills';

const SHOOT_POSE_TICKS = 14;
const CHARGE_CAP_TICKS = 600;
const JUMP_RELEASE_DAMPING = 0.35;

export function createHeroStepOutput(): HeroStepOutput {
  return { cues: [], shots: [], skillTriggers: [] };
}

export function clearHeroStepOutput(out: HeroStepOutput): void {
  out.cues.length = 0;
  out.shots.length = 0;
  out.skillTriggers.length = 0;
}

function setAct(hero: HeroState, act: HeroAct): void {
  if (hero.act !== act) {
    hero.act = act;
    hero.actTick = 0;
  }
}

function restartAct(hero: HeroState, act: HeroAct): void {
  hero.act = act;
  hero.actTick = 0;
}

function tickTimers(hero: HeroState): void {
  if (hero.invuln > 0) {
    hero.invuln -= 1;
  }
  if (hero.cooldown1 > 0) {
    hero.cooldown1 -= 1;
  }
  if (hero.cooldown2 > 0) {
    hero.cooldown2 -= 1;
  }
  if (hero.shotCooldown > 0) {
    hero.shotCooldown -= 1;
  }
  if (hero.dashCooldown > 0) {
    hero.dashCooldown -= 1;
  }
  if (hero.coyote > 0) {
    hero.coyote -= 1;
  }
  if (hero.jumpBuffer > 0) {
    hero.jumpBuffer -= 1;
  }
  if (hero.wallKickLock > 0) {
    hero.wallKickLock -= 1;
  }
  if (hero.shootPose > 0) {
    hero.shootPose -= 1;
  }
  if (hero.dropThrough > 0) {
    hero.dropThrough -= 1;
  }
  hero.energy = Math.min(
    HERO_PHYSICS.energyMax,
    hero.energy + HERO_PHYSICS.energyRegenPerSecond * TICK_SECONDS,
  );
}

function applyGravity(hero: HeroState): void {
  hero.vy = Math.min(hero.vy + HERO_PHYSICS.gravity, HERO_PHYSICS.terminalFallSpeed);
}

function isGroundAttack(act: HeroAct): boolean {
  return act === HERO_ACT.attack1 || act === HERO_ACT.attack2 || act === HERO_ACT.attack3;
}

function isSkillAct(act: HeroAct): boolean {
  return act === HERO_ACT.skill1 || act === HERO_ACT.skill2;
}

function restingAct(hero: HeroState, moveDir: number): HeroAct {
  if (hero.grounded) {
    return moveDir !== 0 ? HERO_ACT.run : HERO_ACT.idle;
  }
  return hero.vy < 0 ? HERO_ACT.jump : HERO_ACT.fall;
}

function fireShot(
  hero: HeroState,
  derived: HeroDerived,
  kind: HeroShotKind,
  out: HeroStepOutput,
): void {
  const dir: 1 | -1 =
    hero.act === HERO_ACT.wallSlide && hero.wallDir !== 0 ? (-hero.wallDir as 1 | -1) : hero.facing;
  hero.shotSeq += 1;
  hero.shootPose = SHOOT_POSE_TICKS;
  out.shots.push({
    kind,
    x: hero.x + dir * derived.def.muzzle.x,
    y: hero.y + derived.def.muzzle.y,
    dir,
    seq: hero.shotSeq,
  });
}

function stepShooting(
  hero: HeroState,
  derived: HeroDerived,
  buttons: number,
  pressed: number,
  released: number,
  out: HeroStepOutput,
): void {
  const canFire =
    !isGroundAttack(hero.act) && hero.act !== HERO_ACT.dashSlash && hero.act !== HERO_ACT.airSlash;
  if (pressed & BUTTON.shoot && canFire && hero.shotCooldown === 0) {
    fireShot(hero, derived, 'heroShot', out);
    hero.shotCooldown = derived.def.shotCooldownTicks;
    out.cues.push('shot');
  }
  if (buttons & BUTTON.shoot) {
    hero.charge = Math.min(hero.charge + 1, CHARGE_CAP_TICKS);
    return;
  }
  if (released & BUTTON.shoot && canFire) {
    if (hero.charge >= derived.chargeLevel2Ticks) {
      fireShot(hero, derived, 'heroCharge2', out);
      out.cues.push('chargedShot2');
    } else if (hero.charge >= derived.chargeLevel1Ticks) {
      fireShot(hero, derived, 'heroCharge1', out);
      out.cues.push('chargedShot1');
    }
  }
  hero.charge = 0;
}

function tryStartSkill(
  hero: HeroState,
  derived: HeroDerived,
  pressed: number,
  out: HeroStepOutput,
): boolean {
  const wantsFirst = (pressed & BUTTON.skill1) !== 0;
  const wantsSecond = (pressed & BUTTON.skill2) !== 0;
  if (!wantsFirst && !wantsSecond) {
    return false;
  }
  const index: 0 | 1 = wantsFirst ? 0 : 1;
  const skill = derived.def.skills[index];
  const cooldown = index === 0 ? hero.cooldown1 : hero.cooldown2;
  if (cooldown > 0 || hero.energy < skill.energyCost) {
    return false;
  }
  hero.energy -= skill.energyCost;
  if (index === 0) {
    hero.cooldown1 = derived.skillCooldownTicks[0];
  } else {
    hero.cooldown2 = derived.skillCooldownTicks[1];
  }
  restartAct(hero, index === 0 ? HERO_ACT.skill1 : HERO_ACT.skill2);
  hero.skillPhase = 0;
  hero.swingId += 1;
  hero.dashLeft = 0;
  hero.dashCarry = false;
  hero.comboQueued = false;
  out.cues.push(index === 0 ? 'skill1' : 'skill2');
  return true;
}

function stepIncapacitated(hero: HeroState, stage: StageRuntime, out: HeroStepOutput): void {
  const wasGrounded = hero.grounded;
  applyGravity(hero);
  if (hero.act === HERO_ACT.down || hero.act === HERO_ACT.victory) {
    hero.vx = 0;
    hero.downTicks += hero.act === HERO_ACT.down ? 1 : 0;
  }
  moveHero(stage, hero);
  hero.actTick += 1;
  if (hero.act === HERO_ACT.hurt) {
    if (hero.grounded && !wasGrounded) {
      out.cues.push('land');
    }
    if (hero.actTick >= HERO_PHYSICS.hurtLockTicks) {
      hero.vx = 0;
      restartAct(hero, hero.grounded ? HERO_ACT.idle : HERO_ACT.fall);
    }
  }
}

function startJump(hero: HeroState, buttons: number, out: HeroStepOutput): void {
  hero.vy = -HERO_PHYSICS.jumpSpeed;
  hero.grounded = false;
  hero.coyote = 0;
  hero.jumpBuffer = 0;
  hero.dashCarry =
    hero.dashLeft > 0 || (hero.act === HERO_ACT.dash && (buttons & BUTTON.dash) !== 0);
  hero.dashLeft = 0;
  restartAct(hero, HERO_ACT.jump);
  out.cues.push('jump');
}

function startWallKick(hero: HeroState, buttons: number, out: HeroStepOutput): void {
  const away = -hero.wallDir as 1 | -1;
  hero.dashCarry = (buttons & BUTTON.dash) !== 0;
  hero.vy = -HERO_PHYSICS.wallKickSpeed;
  hero.vx = away * (hero.dashCarry ? HERO_PHYSICS.dashSpeed : HERO_PHYSICS.runSpeed);
  hero.facing = away;
  hero.wallKickLock = HERO_PHYSICS.wallKickLockTicks;
  hero.jumpBuffer = 0;
  hero.airDashReady = true;
  hero.dashLeft = 0;
  restartAct(hero, HERO_ACT.wallJump);
  out.cues.push('wallKick');
}

function startAttack(hero: HeroState, out: HeroStepOutput): void {
  hero.comboQueued = false;
  hero.swingId += 1;
  if (!hero.grounded) {
    restartAct(hero, HERO_ACT.airSlash);
    out.cues.push('airSwing');
    return;
  }
  if (hero.act === HERO_ACT.dash) {
    restartAct(hero, HERO_ACT.dashSlash);
    out.cues.push('dashSwing');
    return;
  }
  restartAct(hero, HERO_ACT.attack1);
  out.cues.push('swing1');
}

function advanceCombo(hero: HeroState, moveDir: number, out: HeroStepOutput): void {
  hero.comboQueued = false;
  hero.swingId += 1;
  if (moveDir !== 0) {
    hero.facing = moveDir > 0 ? 1 : -1;
  }
  if (hero.act === HERO_ACT.attack1) {
    restartAct(hero, HERO_ACT.attack2);
    out.cues.push('swing2');
  } else {
    restartAct(hero, HERO_ACT.attack3);
    out.cues.push('swing3');
  }
}

function stepControlled(
  hero: HeroState,
  derived: HeroDerived,
  buttons: number,
  pressed: number,
  stage: StageRuntime,
  out: HeroStepOutput,
): void {
  const moveDir = (buttons & BUTTON.right ? 1 : 0) - (buttons & BUTTON.left ? 1 : 0);
  const wasGrounded = hero.grounded;
  const move = meleeMoveFor(hero, derived);
  const attacking = move !== null;
  const groundAttack = isGroundAttack(hero.act);
  const recovering = move !== null && hero.actTick >= move.startupTicks + move.activeTicks;

  if (pressed & BUTTON.jump) {
    hero.jumpBuffer = HERO_PHYSICS.jumpBufferTicks;
  }
  if (pressed & BUTTON.attack) {
    if (groundAttack && hero.act !== HERO_ACT.attack3) {
      hero.comboQueued = true;
    } else if (!attacking) {
      startAttack(hero, out);
    }
  }

  const freeToMove = !isGroundAttack(hero.act) || recovering;
  if (
    pressed & BUTTON.dash &&
    hero.dashCooldown === 0 &&
    freeToMove &&
    hero.act !== HERO_ACT.dashSlash
  ) {
    if (hero.grounded) {
      if (moveDir !== 0) {
        hero.facing = moveDir > 0 ? 1 : -1;
      }
      restartAct(hero, HERO_ACT.dash);
      hero.dashLeft = HERO_PHYSICS.dashTicks;
      hero.dashCooldown = HERO_PHYSICS.dashTicks + HERO_PHYSICS.dashCooldownTicks;
      out.cues.push('dash');
    } else if (hero.airDashReady && hero.act !== HERO_ACT.airSlash) {
      if (moveDir !== 0) {
        hero.facing = moveDir > 0 ? 1 : -1;
      }
      restartAct(hero, HERO_ACT.airDash);
      hero.dashLeft = HERO_PHYSICS.airDashTicks;
      hero.dashCooldown = HERO_PHYSICS.airDashTicks + HERO_PHYSICS.dashCooldownTicks;
      hero.airDashReady = false;
      hero.dashCarry = false;
      hero.vy = 0;
      out.cues.push('airDash');
    }
  }

  if (hero.jumpBuffer > 0 && freeToMove) {
    if (buttons & BUTTON.down && standingOnOneWay(stage, hero)) {
      hero.dropThrough = 12;
      hero.jumpBuffer = 0;
      hero.grounded = false;
    } else if (hero.grounded || hero.coyote > 0) {
      startJump(hero, buttons, out);
    } else if (hero.wallDir !== 0) {
      startWallKick(hero, buttons, out);
    }
  }

  if (hero.vy < 0 && (buttons & BUTTON.jump) === 0 && hero.act !== HERO_ACT.airDash) {
    hero.vy *= JUMP_RELEASE_DAMPING;
  }

  const activeMove = meleeMoveFor(hero, derived);
  if (isGroundAttack(hero.act) && activeMove) {
    const striking = hero.actTick < activeMove.startupTicks + activeMove.activeTicks;
    hero.vx = striking ? hero.facing * activeMove.lunge : 0;
  } else if (hero.act === HERO_ACT.dash || hero.act === HERO_ACT.dashSlash) {
    if (hero.dashLeft > 0) {
      hero.vx = hero.facing * HERO_PHYSICS.dashSpeed;
      hero.dashLeft -= 1;
    } else {
      hero.vx = 0;
    }
  } else if (hero.act === HERO_ACT.airDash) {
    hero.vx = hero.facing * HERO_PHYSICS.dashSpeed;
    hero.vy = 0;
    hero.dashLeft -= 1;
  } else if (hero.wallKickLock === 0) {
    const speed = hero.dashCarry && !hero.grounded ? HERO_PHYSICS.dashSpeed : derived.runSpeed;
    hero.vx = moveDir * speed;
    if (moveDir !== 0) {
      hero.facing = moveDir > 0 ? 1 : -1;
    }
  }

  if (hero.act !== HERO_ACT.airDash) {
    applyGravity(hero);
  }
  const slidingIntoWall =
    !hero.grounded && hero.vy > 0 && hero.wallDir !== 0 && moveDir === hero.wallDir;
  if (slidingIntoWall && hero.act !== HERO_ACT.airSlash && hero.act !== HERO_ACT.airDash) {
    hero.vy = Math.min(hero.vy, HERO_PHYSICS.wallSlideSpeed);
  }

  moveHero(stage, hero);

  if (hero.grounded) {
    hero.airDashReady = true;
    hero.coyote = HERO_PHYSICS.coyoteTicks;
    if (!wasGrounded) {
      hero.dashCarry = false;
      out.cues.push('land');
    }
  }

  hero.actTick += 1;
  const current = meleeMoveFor(hero, derived);
  if (current) {
    const total = meleeMoveTicks(current);
    if (isGroundAttack(hero.act)) {
      if (!hero.grounded) {
        restartAct(hero, HERO_ACT.fall);
      } else if (
        hero.comboQueued &&
        hero.actTick >= current.chainTick &&
        hero.act !== HERO_ACT.attack3
      ) {
        advanceCombo(hero, moveDir, out);
      } else if (hero.actTick >= total) {
        restartAct(hero, restingAct(hero, moveDir));
      }
    } else if (hero.act === HERO_ACT.airSlash) {
      if (hero.grounded || hero.actTick >= total) {
        restartAct(hero, restingAct(hero, moveDir));
      }
    } else if (hero.actTick >= total && hero.dashLeft <= 0) {
      restartAct(hero, restingAct(hero, moveDir));
    }
    return;
  }
  if (hero.act === HERO_ACT.dash) {
    if (!hero.grounded) {
      hero.dashCarry = true;
      hero.dashLeft = 0;
      restartAct(hero, HERO_ACT.fall);
    } else if (hero.dashLeft <= 0) {
      restartAct(hero, restingAct(hero, moveDir));
    }
    return;
  }
  if (hero.act === HERO_ACT.airDash) {
    if (hero.dashLeft <= 0 || hero.grounded || hero.wallDir === hero.facing) {
      hero.dashLeft = 0;
      restartAct(hero, restingAct(hero, moveDir));
    }
    return;
  }
  if (hero.act === HERO_ACT.wallJump && hero.wallKickLock > 0) {
    return;
  }
  const sliding = !hero.grounded && hero.vy > 0 && hero.wallDir !== 0 && moveDir === hero.wallDir;
  if (sliding) {
    hero.airDashReady = true;
    hero.dashCarry = false;
    hero.facing = hero.wallDir as 1 | -1;
    setAct(hero, HERO_ACT.wallSlide);
    return;
  }
  setAct(hero, restingAct(hero, moveDir));
}

export function stepHero(
  hero: HeroState,
  derived: HeroDerived,
  buttons: number,
  stage: StageRuntime,
  out: HeroStepOutput,
): void {
  if (!hero.active) {
    return;
  }
  const pressed = buttons & ~hero.prevButtons;
  const released = hero.prevButtons & ~buttons;
  hero.prevButtons = buttons;
  tickTimers(hero);

  if (hero.act === HERO_ACT.down || hero.act === HERO_ACT.hurt || hero.act === HERO_ACT.victory) {
    hero.charge = 0;
    stepIncapacitated(hero, stage, out);
    return;
  }

  if (!isSkillAct(hero.act)) {
    tryStartSkill(hero, derived, pressed, out);
  }

  if (isSkillAct(hero.act)) {
    const moveDir = (buttons & BUTTON.right ? 1 : 0) - (buttons & BUTTON.left ? 1 : 0);
    const motion = stepSkillMotion(hero, derived, moveDir, out);
    if (motion.gravity) {
      applyGravity(hero);
    }
    moveHero(stage, hero);
    hero.actTick += 1;
    if (buttons & BUTTON.shoot) {
      hero.charge = Math.min(hero.charge + 1, CHARGE_CAP_TICKS);
    } else {
      hero.charge = 0;
    }
    if (hero.grounded) {
      hero.airDashReady = true;
      hero.coyote = HERO_PHYSICS.coyoteTicks;
    }
    if (motion.finished) {
      hero.vx = 0;
      hero.skillPhase = 0;
      restartAct(hero, restingAct(hero, moveDir));
    }
    return;
  }

  stepShooting(hero, derived, buttons, pressed, released, out);
  stepControlled(hero, derived, buttons, pressed, stage, out);
}
