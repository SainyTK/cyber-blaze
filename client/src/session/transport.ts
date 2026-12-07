import type { ClientMessage, InputFrame, RoomErrorCode, RoomState, Snapshot } from '@shared/types';
import type { ConnectionStatus } from '../types/app';

export interface TransportHandlers {
  onWelcome(clientId: string): void;
  onRoomState(state: RoomState): void;
  onSnapshot(snapshot: Snapshot): void;
  onError(code: RoomErrorCode, message: string): void;
  onStatus(status: ConnectionStatus, message: string): void;
  onPing(milliseconds: number): void;
}

export interface RoomTransport {
  readonly authoritativeLocally: boolean;
  readonly pausable: boolean;
  send(message: ClientMessage): void;
  sendInputs(localIndex: number, frames: InputFrame[]): void;
  tick(): void;
  close(): void;
}
