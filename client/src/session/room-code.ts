import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from '@shared/constants';

export function randomRoomCode(): string {
  const picks = crypto.getRandomValues(new Uint32Array(ROOM_CODE_LENGTH));
  return Array.from(picks, (pick) => ROOM_CODE_ALPHABET[pick % ROOM_CODE_ALPHABET.length]).join('');
}

export function randomSeed(): number {
  return (crypto.getRandomValues(new Uint32Array(1))[0] % 0x7ffffffe) + 1;
}
