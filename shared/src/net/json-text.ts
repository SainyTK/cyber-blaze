import type { ByteReader } from './byte-reader';
import type { ByteWriter } from './byte-writer';
import { NetDecodeError } from './decode-error';

const NON_ASCII_CODE_UNIT = /[\u0080-￿]/g;
const MAX_ASCII_CODE = 0x7f;

function escapeCodeUnit(codeUnit: string): string {
  return `\\u${codeUnit.charCodeAt(0).toString(16).padStart(4, '0')}`;
}

export function writeJson(writer: ByteWriter, value: unknown): void {
  const text = (JSON.stringify(value) ?? 'null').replace(NON_ASCII_CODE_UNIT, escapeCodeUnit);
  writer.varuint(text.length);
  for (let index = 0; index < text.length; index += 1) {
    writer.u8(text.charCodeAt(index));
  }
}

export function readJson(reader: ByteReader): unknown {
  const length = reader.count(1);
  let text = '';
  for (let index = 0; index < length; index += 1) {
    const code = reader.u8();
    if (code > MAX_ASCII_CODE) {
      throw new NetDecodeError(`JSON text holds the non-ASCII byte ${code}`);
    }
    text += String.fromCharCode(code);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new NetDecodeError('JSON text is malformed');
  }
}
