import type { PickupView } from '../types';
import type { ByteReader } from './byte-reader';
import type { ByteWriter } from './byte-writer';
import { readIdAfter, writeIdAfter } from './id-delta';
import { readPosition, writePosition } from './quantize';

const MIN_PICKUP_BYTES = 6;

export function writePickups(writer: ByteWriter, pickups: PickupView[]): void {
  writer.varuint(pickups.length);
  let previousId = 0;
  for (const pickup of pickups) {
    writeIdAfter(writer, pickup.id, previousId);
    previousId = pickup.id;
    writePosition(writer, pickup.x);
    writePosition(writer, pickup.y);
    writer.varuint(pickup.value);
  }
}

export function readPickups(reader: ByteReader): PickupView[] {
  const count = reader.count(MIN_PICKUP_BYTES);
  const pickups: PickupView[] = [];
  let previousId = 0;
  for (let index = 0; index < count; index += 1) {
    const id = readIdAfter(reader, previousId);
    previousId = id;
    const x = readPosition(reader);
    const y = readPosition(reader);
    const value = reader.varuint();
    pickups.push({ id, x, y, value });
  }
  return pickups;
}
