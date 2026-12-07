import type { GameEvent, GameEventType } from '../types';
import type { ByteReader } from './byte-reader';
import type { ByteWriter } from './byte-writer';
import { NetDecodeError } from './decode-error';
import { FLAG_FIELD } from './event-field';
import { EVENT_SCHEMAS } from './event-schema';

const FLAGS_PER_BYTE = 8;
const MIN_EVENT_BYTES = 1;

interface ErasedField {
  readonly write: (writer: ByteWriter, value: never) => void;
  readonly read: (reader: ByteReader) => unknown;
}

interface ValueField {
  readonly name: string;
  readonly field: ErasedField;
}

interface EventPlan {
  readonly type: GameEventType;
  readonly flagNames: readonly string[];
  readonly valueFields: readonly ValueField[];
}

function planFor(type: GameEventType): EventPlan {
  const schema: Record<string, typeof FLAG_FIELD | ErasedField> = EVENT_SCHEMAS[type];
  const flagNames: string[] = [];
  const valueFields: ValueField[] = [];
  for (const [name, field] of Object.entries(schema)) {
    if (field === FLAG_FIELD) {
      flagNames.push(name);
    } else {
      valueFields.push({ name, field });
    }
  }
  return { type, flagNames, valueFields };
}

const EVENT_TYPES = Object.keys(EVENT_SCHEMAS) as GameEventType[];
const EVENT_PLANS = EVENT_TYPES.map(planFor);
const PLAN_INDEX_BY_TYPE = new Map<string, number>(EVENT_TYPES.map((type, index) => [type, index]));

function writeFlags(
  writer: ByteWriter,
  names: readonly string[],
  fields: Record<string, unknown>,
): void {
  for (let first = 0; first < names.length; first += FLAGS_PER_BYTE) {
    const end = Math.min(names.length, first + FLAGS_PER_BYTE);
    let bits = 0;
    for (let index = first; index < end; index += 1) {
      if (fields[names[index]] === true) {
        bits |= 1 << (index - first);
      }
    }
    writer.u8(bits);
  }
}

function readFlags(
  reader: ByteReader,
  names: readonly string[],
  fields: Record<string, unknown>,
): void {
  for (let first = 0; first < names.length; first += FLAGS_PER_BYTE) {
    const end = Math.min(names.length, first + FLAGS_PER_BYTE);
    const bits = reader.u8();
    for (let index = first; index < end; index += 1) {
      fields[names[index]] = (bits & (1 << (index - first))) !== 0;
    }
  }
}

export function writeEvents(writer: ByteWriter, events: GameEvent[]): void {
  writer.varuint(events.length);
  for (const event of events) {
    const planIndex = PLAN_INDEX_BY_TYPE.get(event.type);
    if (planIndex === undefined) {
      throw new Error(`net encode: "${event.type}" is not a known event type`);
    }
    const plan = EVENT_PLANS[planIndex];
    const fields: Record<string, unknown> = event;
    writer.varuint(planIndex);
    writeFlags(writer, plan.flagNames, fields);
    for (const { name, field } of plan.valueFields) {
      field.write(writer, fields[name] as never);
    }
  }
}

export function readEvents(reader: ByteReader): GameEvent[] {
  const count = reader.count(MIN_EVENT_BYTES);
  const events: GameEvent[] = [];
  for (let index = 0; index < count; index += 1) {
    const planIndex = reader.varuint();
    if (planIndex >= EVENT_PLANS.length) {
      throw new NetDecodeError(`event type index ${planIndex} is out of range`);
    }
    const plan = EVENT_PLANS[planIndex];
    const fields: Record<string, unknown> = { type: plan.type };
    readFlags(reader, plan.flagNames, fields);
    for (const { name, field } of plan.valueFields) {
      fields[name] = field.read(reader);
    }
    events.push(fields as GameEvent);
  }
  return events;
}
