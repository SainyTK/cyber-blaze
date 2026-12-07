import type { ChipElement, Element } from '../constants/elements';
import type { HeroId, UpgradeRanks, UpgradeTrack } from '../constants/heroes';
import type { RankResult } from './events';
import type { BuildCommand } from './input';
import type { StageId } from './stage';

export type RoomPhase = 'lobby' | 'playing' | 'debrief' | 'failed' | 'ending';

export interface SeatState {
  slot: number;
  occupied: boolean;
  clientId: string;
  localIndex: number;
  name: string;
  heroId: HeroId | null;
  ready: boolean;
  connected: boolean;
  chip: Element;
  ranks: UpgradeRanks;
  skillPoints: number;
}

export interface RoomState {
  code: string;
  phase: RoomPhase;
  hostClientId: string;
  stageIndex: number;
  stageId: StageId;
  seats: SeatState[];
  lastResult: RankResult | null;
  campaignResults: (RankResult | null)[];
  matchSeed: number;
  matchId: number;
}

export interface LocalPlayerInfo {
  name: string;
}

export type ClientMessage =
  | { type: 'createRoom'; players: LocalPlayerInfo[]; sessionToken: string }
  | { type: 'joinRoom'; code: string; players: LocalPlayerInfo[]; sessionToken: string }
  | { type: 'leaveRoom' }
  | { type: 'addLocalPlayer'; name: string }
  | { type: 'removeLocalPlayer'; localIndex: number }
  | { type: 'setName'; localIndex: number; name: string }
  | { type: 'pickHero'; localIndex: number; heroId: HeroId | null }
  | { type: 'setReady'; localIndex: number; ready: boolean }
  | { type: 'setChip'; localIndex: number; chip: ChipElement | 'none' }
  | { type: 'buyUpgrade'; localIndex: number; track: UpgradeTrack }
  | { type: 'selectStage'; stageIndex: number }
  | { type: 'build'; localIndex: number; command: BuildCommand }
  | { type: 'ping'; clientTime: number };

export type ServerMessage =
  | { type: 'welcome'; clientId: string; sessionToken: string }
  | { type: 'roomState'; room: RoomState }
  | { type: 'roomClosed'; reason: string }
  | { type: 'error'; code: RoomErrorCode; message: string }
  | { type: 'pong'; clientTime: number; serverTick: number };

export type RoomErrorCode = 'roomNotFound' | 'roomFull' | 'badRequest' | 'heroTaken' | 'notHost';

export const BINARY_TAG = {
  input: 1,
  snapshot: 2,
} as const;
