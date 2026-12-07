import type { BossView } from '../types';
import type { ByteReader } from './byte-reader';
import type { ByteWriter } from './byte-writer';
import { BOSS_ANIM_TABLE, BOSS_ID_TABLE, BOSS_POSE_TABLE } from './enum-tables';
import { readPosition, writePosition } from './quantize';

const FACING_LEFT_BIT = 1 << 0;
const DESPERATION_BIT = 1 << 1;
const SIPHONING_BIT = 1 << 2;
const ANIM_POSE_SHIFT = 3;

export function writeBoss(writer: ByteWriter, boss: BossView): void {
  const animPose =
    BOSS_ANIM_TABLE.indexOf(boss.anim) * BOSS_POSE_TABLE.size + BOSS_POSE_TABLE.indexOf(boss.pose);
  let head = animPose << ANIM_POSE_SHIFT;
  if (boss.facing < 0) {
    head |= FACING_LEFT_BIT;
  }
  if (boss.desperation) {
    head |= DESPERATION_BIT;
  }
  if (boss.siphoning) {
    head |= SIPHONING_BIT;
  }
  writer.varuint(BOSS_ID_TABLE.indexOf(boss.boss));
  writer.varuint(head);
  writePosition(writer, boss.x);
  writePosition(writer, boss.y);
  writer.f32(boss.hp);
  writer.f32(boss.maxHp);
  writer.varuint(boss.phase);
  writer.varuint(boss.animTick);
}

export function readBoss(reader: ByteReader): BossView {
  const boss = BOSS_ID_TABLE.valueAt(reader.varuint());
  const head = reader.varuint();
  const animPose = head >>> ANIM_POSE_SHIFT;
  const x = readPosition(reader);
  const y = readPosition(reader);
  const hp = reader.f32();
  const maxHp = reader.f32();
  const phase = reader.varuint();
  const animTick = reader.varuint();
  return {
    boss,
    x,
    y,
    facing: (head & FACING_LEFT_BIT) !== 0 ? -1 : 1,
    hp,
    maxHp,
    phase,
    anim: BOSS_ANIM_TABLE.valueAt(Math.floor(animPose / BOSS_POSE_TABLE.size)),
    animTick,
    pose: BOSS_POSE_TABLE.valueAt(animPose % BOSS_POSE_TABLE.size),
    desperation: (head & DESPERATION_BIT) !== 0,
    siphoning: (head & SIPHONING_BIT) !== 0,
  };
}
