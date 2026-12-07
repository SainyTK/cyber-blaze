import { NetDecodeError } from './decode-error';

const VARUINT_LOW_BITS = 28;
const VARUINT_TOP_BYTE_MAX = 0x0f;

export class ByteReader {
  private readonly bytes: Uint8Array;
  private readonly view: DataView;
  private offset = 0;

  constructor(bytes: Uint8Array) {
    this.bytes = bytes;
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }

  remaining(): number {
    return this.bytes.length - this.offset;
  }

  u8(): number {
    this.require(1);
    const value = this.bytes[this.offset];
    this.offset += 1;
    return value;
  }

  u16(): number {
    this.require(2);
    const value = this.bytes[this.offset] | (this.bytes[this.offset + 1] << 8);
    this.offset += 2;
    return value;
  }

  i16(): number {
    return (this.u16() << 16) >> 16;
  }

  f32(): number {
    this.require(4);
    const value = this.view.getFloat32(this.offset, true);
    this.offset += 4;
    return value;
  }

  varuint(): number {
    let value = 0;
    for (let shift = 0; shift < VARUINT_LOW_BITS; shift += 7) {
      const byte = this.u8();
      value |= (byte & 0x7f) << shift;
      if (byte < 0x80) {
        return value;
      }
    }
    const top = this.u8();
    if (top > VARUINT_TOP_BYTE_MAX) {
      throw new NetDecodeError(
        `variable-length integer at byte ${this.offset - 5} exceeds 32 bits`,
      );
    }
    return (value | (top << VARUINT_LOW_BITS)) >>> 0;
  }

  varint(): number {
    const raw = this.varuint();
    return (raw >>> 1) ^ -(raw & 1);
  }

  count(minimumItemBytes: number): number {
    const count = this.varuint();
    if (count * minimumItemBytes > this.remaining()) {
      throw new NetDecodeError(
        `list of ${count} items at byte ${this.offset} does not fit in the remaining ${this.remaining()} bytes`,
      );
    }
    return count;
  }

  finish(): void {
    if (this.offset !== this.bytes.length) {
      throw new NetDecodeError(`${this.remaining()} unexpected bytes after the end of the message`);
    }
  }

  private require(count: number): void {
    if (this.offset + count > this.bytes.length) {
      throw new NetDecodeError(
        `message truncated, needs ${count} bytes at byte ${this.offset} of ${this.bytes.length}`,
      );
    }
  }
}
