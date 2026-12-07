import type { ByteReader } from './byte-reader';
import { NetDecodeError } from './decode-error';

const NO_TAG = 0;

export function binaryTag(bytes: Uint8Array): number {
  return bytes.length > 0 ? bytes[0] : NO_TAG;
}

export function readExpectedTag(reader: ByteReader, expected: number, messageName: string): void {
  const tag = reader.u8();
  if (tag !== expected) {
    throw new NetDecodeError(`expected the ${messageName} tag ${expected} but found ${tag}`);
  }
}
