import type { RoomState, SeatState } from '@shared/types';

export function isLocalSeat(seat: SeatState, clientId: string): boolean {
  return seat.occupied && seat.clientId === clientId;
}

export function localSeatsOf(room: RoomState | null, clientId: string): SeatState[] {
  if (!room) {
    return [];
  }
  return room.seats
    .filter((seat) => isLocalSeat(seat, clientId))
    .sort((first, second) => first.localIndex - second.localIndex);
}

export function occupiedSeatsOf(room: RoomState | null): SeatState[] {
  if (!room) {
    return [];
  }
  return room.seats.filter((seat) => seat.occupied);
}

export function allSeatsReady(room: RoomState | null): boolean {
  const occupied = occupiedSeatsOf(room);
  return occupied.length > 0 && occupied.every((seat) => seat.ready && seat.heroId !== null);
}
