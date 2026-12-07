import type { HeroAct, HeroState } from '../types';
import { HERO_ACT } from '../types';
import type { ByteReader } from './byte-reader';
import type { ByteWriter } from './byte-writer';
import { NetDecodeError } from './decode-error';

const ACTIVE_BIT = 1;
const SLOT_SHIFT = 1;
const FACING_LEFT_BIT = 1 << 0;
const GROUNDED_BIT = 1 << 1;
const DASH_CARRY_BIT = 1 << 2;
const AIR_DASH_READY_BIT = 1 << 3;
const COMBO_QUEUED_BIT = 1 << 4;
const WALL_DIR_SHIFT = 5;
const WALL_DIR_MASK = 3;
const WALL_DIRS: readonly HeroState['wallDir'][] = [-1, 0, 1];
const MIN_HERO_BYTES = 1;

const HERO_ACTS: ReadonlySet<number> = new Set(Object.values(HERO_ACT));

function isHeroAct(value: number): value is HeroAct {
  return HERO_ACTS.has(value);
}

function inactiveHero(slot: number): HeroState {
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

function stateBits(hero: HeroState): number {
  let bits = (hero.wallDir + 1) << WALL_DIR_SHIFT;
  if (hero.facing < 0) {
    bits |= FACING_LEFT_BIT;
  }
  if (hero.grounded) {
    bits |= GROUNDED_BIT;
  }
  if (hero.dashCarry) {
    bits |= DASH_CARRY_BIT;
  }
  if (hero.airDashReady) {
    bits |= AIR_DASH_READY_BIT;
  }
  if (hero.comboQueued) {
    bits |= COMBO_QUEUED_BIT;
  }
  return bits;
}

function writeActiveHero(writer: ByteWriter, hero: HeroState): void {
  writer.f32(hero.x);
  writer.f32(hero.y);
  writer.f32(hero.vx);
  writer.f32(hero.vy);
  writer.f32(hero.hp);
  writer.f32(hero.energy);
  writer.u8(stateBits(hero));
  writer.u8(hero.act);
  writer.varuint(hero.actTick);
  writer.varuint(hero.coyote);
  writer.varuint(hero.jumpBuffer);
  writer.varuint(hero.dashLeft);
  writer.varuint(hero.dashCooldown);
  writer.varuint(hero.wallKickLock);
  writer.varuint(hero.dropThrough);
  writer.varuint(hero.swingId);
  writer.varuint(hero.charge);
  writer.varuint(hero.shotCooldown);
  writer.varuint(hero.shotSeq);
  writer.varuint(hero.shootPose);
  writer.varuint(hero.maxHp);
  writer.varuint(hero.invuln);
  writer.varuint(hero.cooldown1);
  writer.varuint(hero.cooldown2);
  writer.varuint(hero.reviveProgress);
  writer.varuint(hero.downTicks);
  writer.varuint(hero.skillPhase);
  writer.varuint(hero.prevButtons);
}

function readActiveHero(reader: ByteReader, slot: number): HeroState {
  const x = reader.f32();
  const y = reader.f32();
  const vx = reader.f32();
  const vy = reader.f32();
  const hp = reader.f32();
  const energy = reader.f32();
  const bits = reader.u8();
  const act = reader.u8();
  const actTick = reader.varuint();
  const coyote = reader.varuint();
  const jumpBuffer = reader.varuint();
  const dashLeft = reader.varuint();
  const dashCooldown = reader.varuint();
  const wallKickLock = reader.varuint();
  const dropThrough = reader.varuint();
  const swingId = reader.varuint();
  const charge = reader.varuint();
  const shotCooldown = reader.varuint();
  const shotSeq = reader.varuint();
  const shootPose = reader.varuint();
  const maxHp = reader.varuint();
  const invuln = reader.varuint();
  const cooldown1 = reader.varuint();
  const cooldown2 = reader.varuint();
  const reviveProgress = reader.varuint();
  const downTicks = reader.varuint();
  const skillPhase = reader.varuint();
  const prevButtons = reader.varuint();
  const wallDir = WALL_DIRS[(bits >> WALL_DIR_SHIFT) & WALL_DIR_MASK];
  if (wallDir === undefined) {
    throw new NetDecodeError(`hero ${slot} has an invalid wall direction`);
  }
  if (!isHeroAct(act)) {
    throw new NetDecodeError(`hero ${slot} has the unknown act ${act}`);
  }
  return {
    slot,
    active: true,
    x,
    y,
    vx,
    vy,
    facing: (bits & FACING_LEFT_BIT) !== 0 ? -1 : 1,
    act,
    actTick,
    grounded: (bits & GROUNDED_BIT) !== 0,
    wallDir,
    coyote,
    jumpBuffer,
    dashLeft,
    dashCooldown,
    dashCarry: (bits & DASH_CARRY_BIT) !== 0,
    airDashReady: (bits & AIR_DASH_READY_BIT) !== 0,
    wallKickLock,
    dropThrough,
    comboQueued: (bits & COMBO_QUEUED_BIT) !== 0,
    swingId,
    charge,
    shotCooldown,
    shotSeq,
    shootPose,
    hp,
    maxHp,
    invuln,
    energy,
    cooldown1,
    cooldown2,
    reviveProgress,
    downTicks,
    skillPhase,
    prevButtons,
  };
}

export function writeHeroes(writer: ByteWriter, heroes: HeroState[]): void {
  writer.varuint(heroes.length);
  for (const hero of heroes) {
    if (hero.active) {
      writer.varuint((hero.slot << SLOT_SHIFT) | ACTIVE_BIT);
      writeActiveHero(writer, hero);
    } else {
      writer.varuint(hero.slot << SLOT_SHIFT);
    }
  }
}

export function readHeroes(reader: ByteReader): HeroState[] {
  const count = reader.count(MIN_HERO_BYTES);
  const heroes: HeroState[] = [];
  for (let index = 0; index < count; index += 1) {
    const head = reader.varuint();
    const slot = head >>> SLOT_SHIFT;
    heroes.push((head & ACTIVE_BIT) !== 0 ? readActiveHero(reader, slot) : inactiveHero(slot));
  }
  return heroes;
}
