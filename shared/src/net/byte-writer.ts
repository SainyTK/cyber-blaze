const INITIAL_CAPACITY = 4096;
const MAX_VARUINT = 0xffffffff;
const MAX_VARUINT_BYTES = 5;
const MIN_I16 = -32768;
const MAX_I16 = 32767;

export class ByteWriter {
  private bytes = new Uint8Array(INITIAL_CAPACITY);
  private view = new DataView(this.bytes.buffer);
  private length = 0;

  reset(): void {
    this.length = 0;
  }

  finish(): Uint8Array {
    return this.bytes.subarray(0, this.length);
  }

  u8(value: number): void {
    this.reserve(1);
    this.bytes[this.length] = value;
    this.length += 1;
  }

  u16(value: number): void {
    this.reserve(2);
    this.bytes[this.length] = value & 0xff;
    this.bytes[this.length + 1] = (value >> 8) & 0xff;
    this.length += 2;
  }

  clampedI16(value: number): void {
    this.reserve(2);
    const clamped = Math.min(MAX_I16, Math.max(MIN_I16, value));
    this.bytes[this.length] = clamped & 0xff;
    this.bytes[this.length + 1] = (clamped >> 8) & 0xff;
    this.length += 2;
  }

  f32(value: number): void {
    this.reserve(4);
    this.view.setFloat32(this.length, value, true);
    this.length += 4;
  }

  varuint(value: number): void {
    this.reserve(MAX_VARUINT_BYTES);
    let rest = value > 0 ? Math.min(Math.round(value), MAX_VARUINT) : 0;
    while (rest > 0x7f) {
      this.bytes[this.length] = (rest & 0x7f) | 0x80;
      this.length += 1;
      rest = rest >>> 7;
    }
    this.bytes[this.length] = rest;
    this.length += 1;
  }

  varint(value: number): void {
    this.varuint(((value << 1) ^ (value >> 31)) >>> 0);
  }

  private reserve(count: number): void {
    const needed = this.length + count;
    if (needed <= this.bytes.length) {
      return;
    }
    let capacity = this.bytes.length * 2;
    while (capacity < needed) {
      capacity *= 2;
    }
    const grown = new Uint8Array(capacity);
    grown.set(this.bytes.subarray(0, this.length));
    this.bytes = grown;
    this.view = new DataView(grown.buffer);
  }
}
