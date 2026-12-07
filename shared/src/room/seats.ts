import { MAX_PLAYERS } from '../constants/game';
import { emptyUpgradeRanks, HERO_IDS, type HeroId } from '../constants/heroes';
import type { RoomState, SeatState } from '../types/protocol';

export function emptySeat(slot: number): SeatState {
  return {
    slot,
    occupied: false,
    clientId: '',
    localIndex: 0,
    name: '',
    heroId: null,
    ready: false,
    connected: false,
    chip: 'none',
    ranks: emptyUpgradeRanks(),
    skillPoints: 0,
  };
}

export function emptySeats(): SeatState[] {
  return Array.from({ length: MAX_PLAYERS }, (_, slot) => emptySeat(slot));
}

export function occupiedSeats(state: RoomState): SeatState[] {
  return state.seats.filter((seat) => seat.occupied);
}

export function seatsOfClient(state: RoomState, clientId: string): SeatState[] {
  return state.seats.filter((seat) => seat.occupied && seat.clientId === clientId);
}

export function findSeat(state: RoomState, clientId: string, localIndex: number): SeatState | null {
  return (
    state.seats.find(
      (seat) => seat.occupied && seat.clientId === clientId && seat.localIndex === localIndex,
    ) ?? null
  );
}

export function freeSeat(state: RoomState): SeatState | null {
  return state.seats.find((seat) => !seat.occupied) ?? null;
}

export function heroTaken(state: RoomState, heroId: HeroId, exceptSlot: number): boolean {
  return state.seats.some(
    (seat) => seat.occupied && seat.slot !== exceptSlot && seat.heroId === heroId,
  );
}

export function firstFreeHero(state: RoomState): HeroId | null {
  return HERO_IDS.find((heroId) => !heroTaken(state, heroId, -1)) ?? null;
}

const DEFAULT_NAME = /^PLAYER \d$/;

export function sanitizeName(name: string, slot: number): string {
  const cleaned = name
    .replace(/[^\x20-\x7e]/g, '')
    .trim()
    .slice(0, 12)
    .toUpperCase();
  return cleaned.length > 0 && !DEFAULT_NAME.test(cleaned) ? cleaned : `PLAYER ${slot + 1}`;
}
