import type { ByteReader } from './byte-reader';
import type { ByteWriter } from './byte-writer';

export function writeIdAfter(writer: ByteWriter, id: number, previousId: number): void {
  writer.varint((id - previousId) | 0);
}

export function readIdAfter(reader: ByteReader, previousId: number): number {
  return (previousId + reader.varint()) >>> 0;
}
