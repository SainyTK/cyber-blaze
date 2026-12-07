import type { HazardView } from '../types';
import type { ByteReader } from './byte-reader';
import type { ByteWriter } from './byte-writer';
import { ELEMENT_TABLE, HAZARD_PATTERN_TABLE, HAZARD_SHAPE_TABLE } from './enum-tables';
import { readIdAfter, writeIdAfter } from './id-delta';
import {
  angleToSteps,
  lengthToSteps,
  readAngle,
  readLength,
  readPosition,
  writeLength,
  writePosition,
} from './quantize';

const ANGLE_BIT = 1 << 0;
const LENGTH_BIT = 1 << 1;
const CLASS_SHIFT = 2;
const SHAPE_ELEMENT_COUNT = HAZARD_SHAPE_TABLE.size * ELEMENT_TABLE.size;
const MIN_HAZARD_BYTES = 10;

export function writeHazards(writer: ByteWriter, hazards: HazardView[]): void {
  writer.varuint(hazards.length);
  let previousId = 0;
  for (const hazard of hazards) {
    const angleSteps = angleToSteps(hazard.angle);
    const lengthSteps = lengthToSteps(hazard.length);
    const shapeElement =
      HAZARD_SHAPE_TABLE.indexOf(hazard.shape) * ELEMENT_TABLE.size +
      ELEMENT_TABLE.indexOf(hazard.element);
    const hazardClass =
      HAZARD_PATTERN_TABLE.indexOf(hazard.pattern) * SHAPE_ELEMENT_COUNT + shapeElement;
    let head = hazardClass << CLASS_SHIFT;
    if (angleSteps !== 0) {
      head |= ANGLE_BIT;
    }
    if (lengthSteps !== 0) {
      head |= LENGTH_BIT;
    }
    writeIdAfter(writer, hazard.id, previousId);
    previousId = hazard.id;
    writer.varuint(head);
    writePosition(writer, hazard.x);
    writePosition(writer, hazard.y);
    writeLength(writer, hazard.radius);
    if (angleSteps !== 0) {
      writer.u16(angleSteps);
    }
    if (lengthSteps !== 0) {
      writer.varuint(lengthSteps);
    }
    writer.varuint(hazard.windupLeft);
    writer.varuint(hazard.windupTotal);
    writer.varuint(hazard.activeLeft);
  }
}

export function readHazards(reader: ByteReader): HazardView[] {
  const count = reader.count(MIN_HAZARD_BYTES);
  const hazards: HazardView[] = [];
  let previousId = 0;
  for (let index = 0; index < count; index += 1) {
    const id = readIdAfter(reader, previousId);
    previousId = id;
    const head = reader.varuint();
    const hazardClass = head >>> CLASS_SHIFT;
    const shapeElement = hazardClass % SHAPE_ELEMENT_COUNT;
    const pattern = HAZARD_PATTERN_TABLE.valueAt(Math.floor(hazardClass / SHAPE_ELEMENT_COUNT));
    const shape = HAZARD_SHAPE_TABLE.valueAt(Math.floor(shapeElement / ELEMENT_TABLE.size));
    const element = ELEMENT_TABLE.valueAt(shapeElement % ELEMENT_TABLE.size);
    const x = readPosition(reader);
    const y = readPosition(reader);
    const radius = readLength(reader);
    const angle = (head & ANGLE_BIT) !== 0 ? readAngle(reader) : 0;
    const length = (head & LENGTH_BIT) !== 0 ? readLength(reader) : 0;
    const windupLeft = reader.varuint();
    const windupTotal = reader.varuint();
    const activeLeft = reader.varuint();
    hazards.push({
      id,
      shape,
      pattern,
      x,
      y,
      radius,
      angle,
      length,
      windupLeft,
      windupTotal,
      activeLeft,
      element,
    });
  }
  return hazards;
}
