import {
  BOSS_DEATH_TICKS,
  BOSS_PHASE_COUNT,
  BOSS_PHASE_SHIFT_TICKS,
  BOSS_SCALING,
  BOSS_STAGGER_TICKS,
  BOSSES,
  type BossId,
  type BossPattern,
} from '../constants/bosses';
import { BOSS_INTRO_TICKS, TICK_RATE } from '../constants/game';
import { HERO_PHYSICS } from '../constants/heroes';
import type { HeroState } from '../types/hero';
import { HERO_ACT } from '../types/hero';
import { clamp, distanceSquared } from '../utils/math';
import { nextFloat, nextInt, nextRange } from '../utils/rng';
import { damageCore, damageHero, damageTurret, dropCrystals, knockTurretOffline } from './combat';
import { laneKindFor, lanesOfKind, spawnEnemy } from './enemies';
import { clearBossHazards, spawnBeam, spawnStrike, spawnWave } from './hazards';
import { solidAtPoint } from './stage-runtime';
import type { Boss, Turret, World } from './world';
import { allocateId, emit } from './world';

const STRIKE_TICKS = 22;
const RECOVER_TICKS = 26;
const STAGGER_THRESHOLD = 420;
const STAGGER_COOLDOWN_TICKS = 8 * TICK_RATE;
const LEAP_TICKS = 40;
const LEAP_HEIGHT = 86;
const CHARGE_MAX_TICKS = 110;
const BEAM_LENGTH = 420;
const ORB_LIFE_TICKS = 300;
const STEP_INTERVAL_TICKS = 34;

function livingHeroes(world: World): HeroState[] {
  return world.heroes.filter((hero) => hero.active && hero.act !== HERO_ACT.down);
}

function nearestHero(world: World, x: number): HeroState | null {
  let best: HeroState | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const hero of livingHeroes(world)) {
    const distance = Math.abs(hero.x - x);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = hero;
    }
  }
  return best;
}

function onlineTurrets(world: World): Turret[] {
  const turrets: Turret[] = [];
  for (const turret of world.turrets) {
    if (turret && turret.status === 'online') {
      turrets.push(turret);
    }
  }
  return turrets;
}

function roamClamp(boss: Boss, x: number): number {
  return clamp(x, boss.homeX - boss.def.roamRadius, boss.homeX + boss.def.roamRadius);
}

function eyePoint(boss: Boss): { x: number; y: number } {
  return { x: boss.x + boss.facing * boss.def.halfWidth * 0.5, y: boss.y - boss.def.height * 0.72 };
}

export function spawnBoss(world: World, id: BossId): Boss {
  const def = BOSSES[id];
  const anchor = def.isMidBoss ? world.stage.def.midBossAnchor : world.stage.def.bossAnchor;
  const extraPlayers = world.playerCount - 1;
  const hp = Math.round(def.hp * (1 + BOSS_SCALING.hpPerExtraPlayer * extraPlayers));
  const boss: Boss = {
    id: allocateId(world),
    def,
    x: anchor.x,
    y: anchor.y - def.hover,
    homeX: anchor.x,
    groundY: anchor.y,
    facing: anchor.facing,
    hp,
    maxHp: hp,
    phase: 0,
    state: 'intro',
    stateTick: 0,
    anim: 'intro',
    pose: 'a',
    pattern: null,
    patternCursor: nextInt(world.rng, 3),
    queue: [],
    repeatsLeft: 0,
    strikeTick: 0,
    strikeTotal: STRIKE_TICKS,
    restLeft: def.restTicks,
    restFactor: 1 - BOSS_SCALING.restFactorPerExtraPlayer * extraPlayers,
    targetX: anchor.x,
    targetY: anchor.y,
    chargeDir: anchor.facing,
    leapFromX: anchor.x,
    siphoning: false,
    siphonDamageTaken: 0,
    staggerMeter: 0,
    staggerCooldown: 0,
    desperation: false,
    hitMarks: [0, 0, 0, 0],
    stepTimer: 0,
  };
  world.boss = boss;
  emit(world, { type: 'bossIntro', boss: id, x: boss.x, y: boss.y });
  return boss;
}

function enterState(boss: Boss, state: Boss['state']): void {
  boss.state = state;
  boss.stateTick = 0;
  if (state === 'idle') {
    boss.anim = 'idle';
    boss.pattern = null;
  } else if (state === 'windup') {
    boss.anim = 'windup';
  } else if (state === 'strike') {
    boss.anim = 'strike';
  } else if (state === 'recover') {
    boss.anim = 'idle';
  } else if (state === 'stagger') {
    boss.anim = 'stagger';
  } else if (state === 'shift') {
    boss.anim = 'roar';
  } else if (state === 'dying') {
    boss.anim = 'dying';
  }
}

function cancelAction(world: World, boss: Boss): void {
  boss.siphoning = false;
  boss.siphonDamageTaken = 0;
  boss.repeatsLeft = 0;
  boss.pattern = null;
  boss.y = boss.groundY - boss.def.hover;
  clearBossHazards(world);
}

function nextPattern(world: World, boss: Boss): BossPattern {
  const queued = boss.queue.shift();
  if (queued) {
    return queued;
  }
  const list = boss.def.phases[boss.phase];
  const pattern = list[boss.patternCursor % list.length];
  boss.patternCursor += 1 + (nextFloat(world.rng) < 0.25 ? 1 : 0);
  return pattern;
}

function placeSlamMarker(
  world: World,
  boss: Boss,
  pattern: Extract<BossPattern, { type: 'slam' }>,
  windup: number,
): void {
  const hero = nearestHero(world, boss.x);
  const reach = boss.def.halfWidth + pattern.radius + 70;
  const targetX = hero
    ? clamp(hero.x, boss.x - reach, boss.x + reach)
    : boss.x + boss.facing * (boss.def.halfWidth + 24);
  boss.targetX = targetX;
  boss.facing = targetX >= boss.x ? 1 : -1;
  spawnStrike(world, {
    pattern: 'slam',
    x: targetX,
    y: boss.groundY,
    radius: pattern.radius,
    windupTicks: windup,
    damage: pattern.damage,
    hitsTurrets: true,
    hitsCore: true,
    shockwaveSpeed: pattern.shockwaveSpeed,
  });
}

function beginPattern(world: World, boss: Boss, pattern: BossPattern): void {
  boss.pattern = pattern;
  boss.pose = pattern.pose;
  boss.repeatsLeft = 0;
  boss.strikeTotal = STRIKE_TICKS;
  enterState(boss, 'windup');
  const hero = nearestHero(world, boss.x);
  if (hero) {
    boss.facing = hero.x >= boss.x ? 1 : -1;
  }
  const eye = eyePoint(boss);
  emit(world, {
    type: 'bossTelegraph',
    pattern: pattern.type,
    x: boss.x,
    y: eye.y,
    ticks: pattern.windupTicks,
  });
  switch (pattern.type) {
    case 'slam': {
      boss.repeatsLeft = pattern.repeats - 1;
      placeSlamMarker(world, boss, pattern, pattern.windupTicks);
      break;
    }
    case 'barrage': {
      const heroes = livingHeroes(world);
      const turrets = onlineTurrets(world);
      for (let index = 0; index < pattern.count; index += 1) {
        let x = boss.x + nextRange(world.rng, -220, 220);
        let y = boss.groundY;
        if (pattern.target === 'heroes' && heroes.length > 0) {
          const hero = heroes[index % heroes.length];
          x = hero.x + nextRange(world.rng, -46, 46);
          y = hero.y;
        } else if (pattern.target === 'turrets' && turrets.length > 0) {
          const turret = turrets[index % turrets.length];
          x = turret.x + nextRange(world.rng, -8, 8);
          y = turret.y + 8;
        } else if (heroes.length > 0) {
          const anchor = heroes[index % heroes.length];
          x = anchor.x + (index - pattern.count / 2) * pattern.radius * 1.5;
          y = anchor.y;
        }
        spawnStrike(world, {
          pattern: 'barrage',
          x,
          y,
          radius: pattern.radius,
          windupTicks: pattern.windupTicks + index * pattern.intervalTicks,
          damage: pattern.damage,
          hitsTurrets: true,
          hitsCore: true,
          shockwaveSpeed: 0,
        });
      }
      boss.strikeTotal = STRIKE_TICKS + pattern.count * pattern.intervalTicks;
      break;
    }
    case 'beam': {
      let targetX = boss.x + boss.facing * 200;
      let targetY = boss.groundY - 16;
      const turrets = onlineTurrets(world);
      if (pattern.target === 'core') {
        targetX = world.stage.def.core.x;
        targetY = world.stage.def.core.y - 30;
      } else if (pattern.target === 'turret' && turrets.length > 0) {
        const turret = turrets[nextInt(world.rng, turrets.length)];
        targetX = turret.x;
        targetY = turret.y;
      } else if (hero) {
        targetX = hero.x;
        targetY = hero.y - HERO_PHYSICS.height * 0.5;
      }
      boss.facing = targetX >= boss.x ? 1 : -1;
      const origin = eyePoint(boss);
      const sweep = (pattern.sweepDegrees * Math.PI) / 180;
      const direction = nextFloat(world.rng) < 0.5 ? 1 : -1;
      const aim = Math.atan2(targetY - origin.y, targetX - origin.x);
      spawnBeam(world, {
        x: origin.x,
        y: origin.y,
        angle: aim - (direction * sweep) / 2,
        length: BEAM_LENGTH,
        width: pattern.width,
        windupTicks: pattern.windupTicks,
        activeTicks: pattern.activeTicks,
        damage: pattern.damage,
        sweepRadians: direction * sweep,
      });
      boss.strikeTotal = pattern.activeTicks;
      break;
    }
    case 'charge': {
      boss.chargeDir = boss.facing;
      boss.strikeTotal = CHARGE_MAX_TICKS;
      break;
    }
    case 'leap': {
      const targetX = roamClamp(boss, hero ? hero.x : boss.x);
      boss.targetX = targetX;
      boss.leapFromX = boss.x;
      boss.strikeTotal = LEAP_TICKS;
      spawnStrike(world, {
        pattern: 'leap',
        x: targetX,
        y: boss.groundY,
        radius: pattern.radius,
        windupTicks: pattern.windupTicks + LEAP_TICKS,
        damage: pattern.damage,
        hitsTurrets: true,
        hitsCore: true,
        shockwaveSpeed: 0,
      });
      break;
    }
    case 'jam': {
      const turrets = onlineTurrets(world)
        .sort(
          (a, b) =>
            distanceSquared(a.x, a.y, boss.x, boss.y) - distanceSquared(b.x, b.y, boss.x, boss.y),
        )
        .slice(0, pattern.count);
      for (const turret of turrets) {
        spawnStrike(world, {
          pattern: 'jam',
          x: turret.x,
          y: turret.y,
          radius: 14,
          windupTicks: pattern.windupTicks,
          damage: 0,
          hitsTurrets: false,
          hitsCore: false,
          shockwaveSpeed: 0,
        }).hitsHeroes = false;
      }
      break;
    }
    case 'coreSiphon': {
      boss.strikeTotal = pattern.channelTicks;
      break;
    }
    case 'orbs': {
      boss.strikeTotal = STRIKE_TICKS + pattern.count * pattern.intervalTicks;
      break;
    }
    case 'shockwave': {
      boss.strikeTotal = STRIKE_TICKS + (pattern.waves - 1) * 24;
      break;
    }
    case 'summon': {
      break;
    }
  }
}

function contactDamage(world: World, boss: Boss, heavy: boolean, scale: number): void {
  for (const hero of livingHeroes(world)) {
    const overlapX = Math.abs(hero.x - boss.x) < boss.def.halfWidth + HERO_PHYSICS.halfWidth - 4;
    const overlapY = hero.y > boss.y - boss.def.height && hero.y - HERO_PHYSICS.height < boss.y;
    if (overlapX && overlapY) {
      damageHero(world, hero, boss.def.contactDamage * scale, boss.x, heavy);
    }
  }
}

function fireOrb(
  world: World,
  boss: Boss,
  pattern: Extract<BossPattern, { type: 'orbs' }>,
  index: number,
): void {
  const origin = eyePoint(boss);
  const heroes = livingHeroes(world);
  const target = heroes.length > 0 ? heroes[index % heroes.length] : null;
  const spread = (index - (pattern.count - 1) / 2) * 0.22;
  const baseAngle = target
    ? Math.atan2(target.y - HERO_PHYSICS.height * 0.5 - origin.y, target.x - origin.x)
    : boss.facing === 1
      ? 0
      : Math.PI;
  const angle = baseAngle + spread;
  world.shots.push({
    id: allocateId(world),
    kind: 'bossOrb',
    team: 'enemy',
    slot: target ? target.slot : -1,
    seq: 0,
    x: origin.x,
    y: origin.y,
    vx: Math.cos(angle) * pattern.speed,
    vy: Math.sin(angle) * pattern.speed,
    gravity: 0,
    radius: 5,
    ttl: ORB_LIFE_TICKS,
    damage: pattern.damage,
    element: 'none',
    pierce: 0,
    splashRadius: 0,
    knockback: 0,
    heavy: false,
    breaksShield: false,
    targetId: 0,
    homing: pattern.homing,
    ignoresTerrain: true,
    scorchDamage: 0,
    hitIds: [],
  });
  emit(world, {
    type: 'shotFired',
    kind: 'bossOrb',
    x: origin.x,
    y: origin.y,
    angle,
    slot: -1,
    socket: -1,
  });
}

function summonAdds(world: World, pattern: Extract<BossPattern, { type: 'summon' }>): void {
  const lanes = lanesOfKind(world, laneKindFor(pattern.kind));
  if (lanes.length === 0) {
    return;
  }
  const count = Math.round(pattern.count * (1 + 0.25 * (world.playerCount - 1)));
  for (let index = 0; index < count; index += 1) {
    const lane = lanes[index % lanes.length];
    const enemy = spawnEnemy(world, pattern.kind, lane, 0);
    enemy.stun = index * 14;
  }
}

function stepStrike(world: World, boss: Boss, pattern: BossPattern): boolean {
  const tick = boss.stateTick;
  switch (pattern.type) {
    case 'slam': {
      if (tick === 1) {
        emit(world, { type: 'bossStep', x: boss.x, y: boss.groundY });
      }
      if (tick >= STRIKE_TICKS) {
        if (boss.repeatsLeft > 0) {
          boss.repeatsLeft -= 1;
          const windup = Math.round(pattern.windupTicks * 0.6);
          placeSlamMarker(world, boss, pattern, windup);
          enterState(boss, 'windup');
          boss.stateTick = pattern.windupTicks - windup;
          return false;
        }
        return true;
      }
      return false;
    }
    case 'charge': {
      const next = boss.x + boss.chargeDir * pattern.speed;
      const limit = roamClamp(boss, next);
      const wall = solidAtPoint(
        world.stage,
        next + boss.chargeDir * boss.def.halfWidth,
        boss.groundY - 8,
      );
      boss.x = wall ? boss.x : limit;
      contactDamage(world, boss, true, pattern.damage / boss.def.contactDamage);
      for (const turret of world.turrets) {
        if (
          turret &&
          Math.abs(turret.x - boss.x) < boss.def.halfWidth &&
          Math.abs(turret.y - boss.groundY) < 40
        ) {
          damageTurret(world, turret, 999);
        }
      }
      if (tick % 9 === 0) {
        emit(world, { type: 'bossStep', x: boss.x, y: boss.groundY });
      }
      return wall || limit !== next || tick >= CHARGE_MAX_TICKS;
    }
    case 'leap': {
      const t = Math.min(1, tick / LEAP_TICKS);
      boss.x = boss.leapFromX + (boss.targetX - boss.leapFromX) * t;
      boss.y = boss.groundY - boss.def.hover - 4 * LEAP_HEIGHT * t * (1 - t);
      if (t >= 1) {
        boss.y = boss.groundY - boss.def.hover;
        emit(world, { type: 'bossStep', x: boss.x, y: boss.groundY });
        return true;
      }
      return false;
    }
    case 'orbs': {
      if (tick % pattern.intervalTicks === 1) {
        const index = Math.floor(tick / pattern.intervalTicks);
        if (index < pattern.count) {
          fireOrb(world, boss, pattern, index);
        }
      }
      return tick >= boss.strikeTotal;
    }
    case 'shockwave': {
      if (tick % 24 === 1 && Math.floor(tick / 24) < pattern.waves) {
        emit(world, { type: 'bossStep', x: boss.x, y: boss.groundY });
        emit(world, { type: 'bossStrike', pattern: 'shockwave', x: boss.x, y: boss.groundY });
        spawnWave(
          world,
          boss.x + boss.def.halfWidth,
          boss.groundY,
          pattern.speed,
          pattern.height,
          pattern.damage,
          0,
        );
        spawnWave(
          world,
          boss.x - boss.def.halfWidth,
          boss.groundY,
          -pattern.speed,
          pattern.height,
          pattern.damage,
          0,
        );
      }
      return tick >= boss.strikeTotal;
    }
    case 'summon': {
      if (tick === 1) {
        summonAdds(world, pattern);
        emit(world, {
          type: 'bossStrike',
          pattern: 'summon',
          x: boss.x,
          y: boss.y - boss.def.height * 0.5,
        });
      }
      return tick >= STRIKE_TICKS;
    }
    case 'jam': {
      if (tick === 1) {
        for (const hazard of world.hazards) {
          if (hazard.pattern !== 'jam') {
            continue;
          }
          for (const turret of world.turrets) {
            if (turret && distanceSquared(turret.x, turret.y, hazard.x, hazard.y) < 100) {
              knockTurretOffline(world, turret, pattern.offlineTicks);
            }
          }
        }
        emit(world, {
          type: 'bossStrike',
          pattern: 'jam',
          x: boss.x,
          y: boss.y - boss.def.height * 0.5,
        });
      }
      return tick >= STRIKE_TICKS;
    }
    case 'coreSiphon': {
      boss.siphoning = true;
      const core = world.stage.def.core;
      if (tick % 15 === 0) {
        damageCore(world, pattern.damagePerSecond / 4, core.x, core.y - 30);
      }
      const breakAt =
        pattern.breakDamage * (1 + BOSS_SCALING.hpPerExtraPlayer * (world.playerCount - 1));
      if (boss.siphonDamageTaken >= breakAt) {
        boss.siphoning = false;
        boss.staggerMeter = STAGGER_THRESHOLD;
        boss.staggerCooldown = 0;
        return true;
      }
      if (tick >= pattern.channelTicks) {
        boss.siphoning = false;
        return true;
      }
      return false;
    }
    case 'barrage':
    case 'beam':
      return tick >= boss.strikeTotal;
  }
}

function beginPhaseShift(world: World, boss: Boss, phase: number): void {
  cancelAction(world, boss);
  boss.phase = phase;
  boss.desperation = phase === BOSS_PHASE_COUNT - 1;
  boss.queue = boss.desperation ? [...boss.def.desperation] : [];
  boss.patternCursor = 0;
  boss.staggerMeter = 0;
  enterState(boss, 'shift');
  emit(world, { type: 'bossPhase', phase, desperation: boss.desperation });
}

function beginDeath(world: World, boss: Boss): void {
  cancelAction(world, boss);
  enterState(boss, 'dying');
  world.shots = world.shots.filter((shot) => shot.team !== 'enemy');
  emit(world, {
    type: 'bossDown',
    boss: boss.def.id,
    x: boss.x,
    y: boss.y - boss.def.height * 0.5,
  });
}

function roam(world: World, boss: Boss): void {
  const hero = nearestHero(world, boss.x);
  if (!hero) {
    boss.anim = 'idle';
    return;
  }
  const preferred = boss.def.halfWidth + 46;
  const gap = hero.x - boss.x;
  boss.facing = gap >= 0 ? 1 : -1;
  let desired = boss.x;
  if (Math.abs(gap) > preferred + 20) {
    desired = boss.x + Math.sign(gap) * boss.def.moveSpeed;
  } else if (Math.abs(gap) < preferred - 20) {
    desired = boss.x - Math.sign(gap) * boss.def.moveSpeed * 0.6;
  }
  const clamped = roamClamp(boss, desired);
  if (Math.abs(clamped - boss.x) > 0.01) {
    boss.x = clamped;
    boss.anim = 'move';
    boss.stepTimer += 1;
    if (boss.stepTimer >= STEP_INTERVAL_TICKS && boss.def.hover === 0) {
      boss.stepTimer = 0;
      emit(world, { type: 'bossStep', x: boss.x, y: boss.groundY });
    }
  } else {
    boss.anim = 'idle';
  }
}

export function stepBoss(world: World): void {
  const boss = world.boss;
  if (!boss) {
    return;
  }
  boss.stateTick += 1;
  if (boss.staggerCooldown > 0) {
    boss.staggerCooldown -= 1;
  }
  if (boss.def.hover > 0 && boss.state !== 'strike') {
    boss.y = boss.groundY - boss.def.hover + Math.sin(world.tick * 0.05) * 5;
  }
  if (boss.state === 'dying') {
    if (boss.stateTick >= BOSS_DEATH_TICKS) {
      dropCrystals(world, boss.x, boss.y - boss.def.height * 0.5, boss.def.bounty);
      world.boss = null;
      world.bossDefeated = !boss.def.isMidBoss;
    }
    return;
  }
  if (boss.hp <= 0) {
    beginDeath(world, boss);
    return;
  }
  if (boss.state === 'intro') {
    if (boss.stateTick >= BOSS_INTRO_TICKS) {
      enterState(boss, 'idle');
      boss.restLeft = Math.round(boss.def.restTicks * 0.5);
    }
    return;
  }
  const phaseForHp = Math.min(
    BOSS_PHASE_COUNT - 1,
    Math.floor((1 - boss.hp / boss.maxHp) * BOSS_PHASE_COUNT),
  );
  if (phaseForHp > boss.phase && boss.state !== 'shift') {
    beginPhaseShift(world, boss, phaseForHp);
    return;
  }
  if (boss.state === 'shift') {
    if (boss.stateTick >= BOSS_PHASE_SHIFT_TICKS) {
      enterState(boss, 'idle');
      boss.restLeft = 20;
    }
    return;
  }
  if (
    boss.staggerMeter >= STAGGER_THRESHOLD &&
    boss.staggerCooldown === 0 &&
    boss.state !== 'stagger'
  ) {
    cancelAction(world, boss);
    boss.staggerMeter = 0;
    boss.staggerCooldown = STAGGER_COOLDOWN_TICKS;
    enterState(boss, 'stagger');
    emit(world, { type: 'bossStagger', x: boss.x, y: boss.y - boss.def.height * 0.5 });
    return;
  }
  if (boss.state === 'stagger') {
    if (boss.stateTick >= BOSS_STAGGER_TICKS) {
      enterState(boss, 'idle');
      boss.restLeft = 30;
    }
    return;
  }
  if (world.tick % 30 === 0) {
    contactDamage(world, boss, false, 1);
  }
  if (boss.state === 'idle') {
    roam(world, boss);
    boss.restLeft -= 1;
    if (boss.restLeft <= 0 && livingHeroes(world).length > 0) {
      beginPattern(world, boss, nextPattern(world, boss));
    }
    return;
  }
  const pattern = boss.pattern;
  if (!pattern) {
    enterState(boss, 'idle');
    return;
  }
  if (boss.state === 'windup') {
    if (boss.stateTick >= pattern.windupTicks) {
      enterState(boss, 'strike');
    }
    return;
  }
  if (boss.state === 'strike') {
    if (stepStrike(world, boss, pattern)) {
      enterState(boss, 'recover');
    }
    return;
  }
  if (boss.state === 'recover' && boss.stateTick >= RECOVER_TICKS) {
    enterState(boss, 'idle');
    const rest =
      boss.def.restTicks * boss.restFactor * (boss.desperation ? 0.6 : 1 - boss.phase * 0.15);
    boss.restLeft = boss.queue.length > 0 ? 12 : Math.round(rest);
  }
}
