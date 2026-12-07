import type { ByteReader } from './byte-reader';
import type { ByteWriter } from './byte-writer';
import { NetDecodeError } from './decode-error';
import type { EnumTable } from './enum-table';
import { readJson, writeJson } from './json-text';
import { angleToSteps, readAngle, readPosition, writePosition } from './quantize';

const POSITION_BYTES = 2;

export interface EventField<Value> {
  readonly write: (writer: ByteWriter, value: Value) => void;
  readonly read: (reader: ByteReader) => Value;
}

export const FLAG_FIELD = 'flag';

export const UINT_FIELD: EventField<number> = {
  write: (writer, value) => {
    writer.varuint(value);
  },
  read: (reader) => reader.varuint(),
};

export const INT_FIELD: EventField<number> = {
  write: (writer, value) => {
    writer.varint(value);
  },
  read: (reader) => reader.varint(),
};

export const FLOAT_FIELD: EventField<number> = {
  write: (writer, value) => {
    writer.f32(value);
  },
  read: (reader) => reader.f32(),
};

export const POSITION_FIELD: EventField<number> = {
  write: writePosition,
  read: readPosition,
};

export const ANGLE_FIELD: EventField<number> = {
  write: (writer, radians) => {
    writer.u16(angleToSteps(radians));
  },
  read: readAngle,
};

export const POSITION_LIST_FIELD: EventField<number[]> = {
  write: (writer, positions) => {
    writer.varuint(positions.length);
    for (const position of positions) {
      writePosition(writer, position);
    }
  },
  read: (reader) => {
    const count = reader.count(POSITION_BYTES);
    const positions: number[] = [];
    for (let index = 0; index < count; index += 1) {
      positions.push(readPosition(reader));
    }
    return positions;
  },
};

export function enumField<Value extends string>(table: EnumTable<Value>): EventField<Value> {
  return {
    write: (writer, value) => {
      writer.varuint(table.indexOf(value));
    },
    read: (reader) => table.valueAt(reader.varuint()),
  };
}

export function jsonObjectField<Value extends object>(): EventField<Value> {
  return {
    write: writeJson,
    read: (reader) => {
      const value = readJson(reader);
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        throw new NetDecodeError('JSON payload is not an object');
      }
      return value as Value;
    },
  };
}
