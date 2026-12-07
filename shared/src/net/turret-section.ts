import type { TurretView } from '../types';
import type { ByteReader } from './byte-reader';
import type { ByteWriter } from './byte-writer';
import { TURRET_KIND_TABLE, TURRET_STATUS_TABLE } from './enum-tables';
import { angleToSteps, readAngle, readHealth, writeHealth } from './quantize';

const KIND_STATUS_COUNT = TURRET_KIND_TABLE.size * TURRET_STATUS_TABLE.size;
const MIN_TURRET_BYTES = 9;

export function writeTurrets(writer: ByteWriter, turrets: TurretView[]): void {
  writer.varuint(turrets.length);
  for (const turret of turrets) {
    const kindStatus =
      TURRET_KIND_TABLE.indexOf(turret.kind) * TURRET_STATUS_TABLE.size +
      TURRET_STATUS_TABLE.indexOf(turret.status);
    writer.varuint(turret.socket);
    writer.varuint(turret.level * KIND_STATUS_COUNT + kindStatus);
    writer.varuint(turret.statusTicks);
    writer.u16(angleToSteps(turret.aim));
    writeHealth(writer, turret.hp);
    writeHealth(writer, turret.barrierHp);
    writer.varint(turret.builder);
    writer.varuint(turret.sellTicksLeft);
  }
}

export function readTurrets(reader: ByteReader): TurretView[] {
  const count = reader.count(MIN_TURRET_BYTES);
  const turrets: TurretView[] = [];
  for (let index = 0; index < count; index += 1) {
    const socket = reader.varuint();
    const head = reader.varuint();
    const kindStatus = head % KIND_STATUS_COUNT;
    const statusTicks = reader.varuint();
    const aim = readAngle(reader);
    const hp = readHealth(reader);
    const barrierHp = readHealth(reader);
    const builder = reader.varint();
    const sellTicksLeft = reader.varuint();
    turrets.push({
      socket,
      kind: TURRET_KIND_TABLE.valueAt(Math.floor(kindStatus / TURRET_STATUS_TABLE.size)),
      level: Math.floor(head / KIND_STATUS_COUNT),
      status: TURRET_STATUS_TABLE.valueAt(kindStatus % TURRET_STATUS_TABLE.size),
      statusTicks,
      aim,
      hp,
      barrierHp,
      builder,
      sellTicksLeft,
    });
  }
  return turrets;
}
