import type { InputFrame } from '../types';
import { BINARY_TAG } from '../types';
import { readExpectedTag } from './binary-tag';
import { ByteReader } from './byte-reader';
import { ByteWriter } from './byte-writer';

const MIN_FRAME_BYTES = 4;

const writer = new ByteWriter();

export function encodeInputFrames(localIndex: number, frames: InputFrame[]): Uint8Array {
  writer.reset();
  writer.u8(BINARY_TAG.input);
  writer.varuint(localIndex);
  writer.varuint(frames.length);
  let previousSeq = 0;
  let firstViewTick = 0;
  for (let index = 0; index < frames.length; index += 1) {
    const frame = frames[index];
    if (index === 0) {
      writer.varuint(frame.seq);
      writer.varint(frame.viewTick);
      firstViewTick = frame.viewTick;
    } else {
      writer.varint((frame.seq - previousSeq) | 0);
      writer.varint((frame.viewTick - firstViewTick) | 0);
    }
    writer.u16(frame.buttons);
    previousSeq = frame.seq;
  }
  return writer.finish();
}

export function decodeInputFrames(bytes: Uint8Array): { localIndex: number; frames: InputFrame[] } {
  const reader = new ByteReader(bytes);
  readExpectedTag(reader, BINARY_TAG.input, 'input');
  const localIndex = reader.varuint();
  const count = reader.count(MIN_FRAME_BYTES);
  const frames: InputFrame[] = [];
  let previousSeq = 0;
  let firstViewTick = 0;
  for (let index = 0; index < count; index += 1) {
    let seq: number;
    let viewTick: number;
    if (index === 0) {
      seq = reader.varuint();
      viewTick = reader.varint();
      firstViewTick = viewTick;
    } else {
      seq = (previousSeq + reader.varint()) >>> 0;
      viewTick = (firstViewTick + reader.varint()) | 0;
    }
    const buttons = reader.u16();
    frames.push({ seq, buttons, viewTick });
    previousSeq = seq;
  }
  reader.finish();
  return { localIndex, frames };
}
