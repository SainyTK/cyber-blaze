import type { RoomErrorCode } from '@shared/types';

export const ROOM_ERROR_TEXT: Record<RoomErrorCode, string> = {
  roomNotFound: 'No room with that code',
  roomFull: 'That room is full',
  badRequest: 'That action is not available right now',
  heroTaken: 'Another player already picked that hero',
  notHost: 'Only the host can do that',
  versionMismatch: 'The host runs another version. Reload the page',
};

export const FATAL_JOIN_ERRORS: ReadonlySet<RoomErrorCode> = new Set([
  'roomNotFound',
  'roomFull',
  'versionMismatch',
]);

export const GUEST_JITTER_BUFFER_FRAMES = 2;
export const HEARTBEAT_MS = 1500;
export const SILENCE_LIMIT_MS = 6000;
export const RECONNECT_DELAYS_MS = [500, 1000, 2000, 3000, 5000];
export const MAX_RECONNECT_ATTEMPTS = 8;
export const ROOM_CODE_ATTEMPTS = 6;
export const MAX_CATCH_UP_TICKS = 6;
export const HOST_LEFT_TEXT = 'The host left, so the room has closed';
