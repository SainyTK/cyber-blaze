import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from '@shared/constants';

export function sanitizeRoomCode(text: string): string {
  return Array.from(text.toUpperCase())
    .filter((character) => ROOM_CODE_ALPHABET.includes(character))
    .slice(0, ROOM_CODE_LENGTH)
    .join('');
}
