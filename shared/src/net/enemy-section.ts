import type { EnemyView } from '../types';
import type { ByteReader } from './byte-reader';
import type { ByteWriter } from './byte-writer';
import { ENEMY_KIND_TABLE } from './enum-tables';
import { readIdAfter, writeIdAfter } from './id-delta';
import {
  angleToSteps,
  positionToSteps,
  readAngle,
  readFraction,
  readPosition,
  writeFraction,
  writePosition,
  ZERO_POSITION_STEPS,
} from './quantize';

const FACING_LEFT_BIT = 1 << 0;
const ANGLE_BIT = 1 << 1;
const FLAGS_BIT = 1 << 2;
const AIM_BIT = 1 << 3;
const KIND_SHIFT = 4;
const MIN_ENEMY_BYTES = 7;

export function writeEnemies(writer: ByteWriter, enemies: EnemyView[]): void {
  writer.varuint(enemies.length);
  let previousId = 0;
  for (const enemy of enemies) {
    const angleSteps = angleToSteps(enemy.angle);
    const aimXSteps = positionToSteps(enemy.aimX);
    const aimYSteps = positionToSteps(enemy.aimY);
    const hasAim = aimXSteps !== ZERO_POSITION_STEPS || aimYSteps !== ZERO_POSITION_STEPS;
    let head = ENEMY_KIND_TABLE.indexOf(enemy.kind) << KIND_SHIFT;
    if (enemy.facing < 0) {
      head |= FACING_LEFT_BIT;
    }
    if (angleSteps !== 0) {
      head |= ANGLE_BIT;
    }
    if (enemy.flags !== 0) {
      head |= FLAGS_BIT;
    }
    if (hasAim) {
      head |= AIM_BIT;
    }
    writeIdAfter(writer, enemy.id, previousId);
    previousId = enemy.id;
    writer.varuint(head);
    writePosition(writer, enemy.x);
    writePosition(writer, enemy.y);
    writeFraction(writer, enemy.hp);
    if (angleSteps !== 0) {
      writer.u16(angleSteps);
    }
    if (enemy.flags !== 0) {
      writer.varuint(enemy.flags);
    }
    if (hasAim) {
      writer.clampedI16(aimXSteps);
      writer.clampedI16(aimYSteps);
    }
  }
}

export function readEnemies(reader: ByteReader): EnemyView[] {
  const count = reader.count(MIN_ENEMY_BYTES);
  const enemies: EnemyView[] = [];
  let previousId = 0;
  for (let index = 0; index < count; index += 1) {
    const id = readIdAfter(reader, previousId);
    previousId = id;
    const head = reader.varuint();
    const kind = ENEMY_KIND_TABLE.valueAt(head >>> KIND_SHIFT);
    const x = readPosition(reader);
    const y = readPosition(reader);
    const hp = readFraction(reader);
    const angle = (head & ANGLE_BIT) !== 0 ? readAngle(reader) : 0;
    const flags = (head & FLAGS_BIT) !== 0 ? reader.varuint() : 0;
    const aimX = (head & AIM_BIT) !== 0 ? readPosition(reader) : 0;
    const aimY = (head & AIM_BIT) !== 0 ? readPosition(reader) : 0;
    enemies.push({
      id,
      kind,
      x,
      y,
      facing: (head & FACING_LEFT_BIT) !== 0 ? -1 : 1,
      angle,
      hp,
      flags,
      aimX,
      aimY,
    });
  }
  return enemies;
}
