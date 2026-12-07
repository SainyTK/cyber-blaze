import type { ShotView } from '../types';
import type { ByteReader } from './byte-reader';
import type { ByteWriter } from './byte-writer';
import { ELEMENT_TABLE, SHOT_KIND_TABLE } from './enum-tables';
import { readIdAfter, writeIdAfter } from './id-delta';
import { readPosition, readVelocity, velocityToSteps, writePosition } from './quantize';

const VERTICAL_VELOCITY_BIT = 1;
const KIND_ELEMENT_SHIFT = 1;
const MIN_SHOT_BYTES = 10;

export function writeShots(writer: ByteWriter, shots: ShotView[]): void {
  writer.varuint(shots.length);
  let previousId = 0;
  for (const shot of shots) {
    const verticalSteps = velocityToSteps(shot.vy);
    const kindElement =
      SHOT_KIND_TABLE.indexOf(shot.kind) * ELEMENT_TABLE.size + ELEMENT_TABLE.indexOf(shot.element);
    let head = kindElement << KIND_ELEMENT_SHIFT;
    if (verticalSteps !== 0) {
      head |= VERTICAL_VELOCITY_BIT;
    }
    writeIdAfter(writer, shot.id, previousId);
    previousId = shot.id;
    writer.varuint(head);
    writePosition(writer, shot.x);
    writePosition(writer, shot.y);
    writer.clampedI16(velocityToSteps(shot.vx));
    if (verticalSteps !== 0) {
      writer.clampedI16(verticalSteps);
    }
    writer.varint(shot.slot);
    writer.varuint(shot.seq);
  }
}

export function readShots(reader: ByteReader): ShotView[] {
  const count = reader.count(MIN_SHOT_BYTES);
  const shots: ShotView[] = [];
  let previousId = 0;
  for (let index = 0; index < count; index += 1) {
    const id = readIdAfter(reader, previousId);
    previousId = id;
    const head = reader.varuint();
    const kindElement = head >>> KIND_ELEMENT_SHIFT;
    const kind = SHOT_KIND_TABLE.valueAt(Math.floor(kindElement / ELEMENT_TABLE.size));
    const element = ELEMENT_TABLE.valueAt(kindElement % ELEMENT_TABLE.size);
    const x = readPosition(reader);
    const y = readPosition(reader);
    const vx = readVelocity(reader);
    const vy = (head & VERTICAL_VELOCITY_BIT) !== 0 ? readVelocity(reader) : 0;
    const slot = reader.varint();
    const seq = reader.varuint();
    shots.push({ id, kind, x, y, vx, vy, element, slot, seq });
  }
  return shots;
}
