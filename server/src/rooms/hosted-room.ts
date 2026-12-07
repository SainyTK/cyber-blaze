import { SNAPSHOT_INTERVAL_TICKS } from '@shared/constants';
import { encodeSnapshot } from '@shared/net';
import { GameRoom } from '@shared/room';
import type {
  ClientMessage,
  InputFrame,
  LocalPlayerInfo,
  RoomErrorCode,
  RoomState,
  ServerMessage,
  Snapshot,
} from '@shared/types';

const JITTER_BUFFER_FRAMES = 2;

export interface RoomSocket {
  sendText(text: string): void;
  sendBinary(bytes: Uint8Array): void;
}

export class HostedRoom {
  readonly code: string;
  private readonly room: GameRoom;
  private readonly sockets = new Map<string, RoomSocket>();
  private idleTicks = 0;

  constructor(code: string, seed: number) {
    this.code = code;
    this.room = new GameRoom(
      {
        code,
        seed,
        snapshotIntervalTicks: SNAPSHOT_INTERVAL_TICKS,
        jitterBufferFrames: JITTER_BUFFER_FRAMES,
      },
      {
        sendRoomState: (state) => this.broadcastRoomState(state),
        sendSnapshot: (snapshot) => this.broadcastSnapshot(snapshot),
      },
    );
  }

  get idleSeconds(): number {
    return this.idleTicks / 60;
  }

  get shouldClose(): boolean {
    return this.room.isEmpty || (!this.room.hasConnectedClients && this.idleSeconds > 90);
  }

  join(clientId: string, players: LocalPlayerInfo[], socket: RoomSocket): RoomErrorCode | null {
    const error = this.room.addClient(clientId, players);
    if (error) {
      return error;
    }
    this.sockets.set(clientId, socket);
    this.send(socket, { type: 'roomState', room: this.room.state });
    return null;
  }

  disconnect(clientId: string, socket: RoomSocket): void {
    if (this.sockets.get(clientId) !== socket) {
      return;
    }
    this.sockets.delete(clientId);
    this.room.setClientConnected(clientId, false);
  }

  leave(clientId: string): void {
    this.sockets.delete(clientId);
    this.room.removeClient(clientId);
  }

  handleMessage(clientId: string, message: ClientMessage): RoomErrorCode | null {
    return this.room.handleMessage(clientId, message);
  }

  pushInput(clientId: string, localIndex: number, frames: InputFrame[]): void {
    this.room.pushInput(clientId, localIndex, frames);
  }

  tick(): void {
    this.idleTicks = this.room.hasConnectedClients ? 0 : this.idleTicks + 1;
    this.room.tick();
  }

  private send(socket: RoomSocket, message: ServerMessage): void {
    socket.sendText(JSON.stringify(message));
  }

  private broadcastRoomState(state: RoomState): void {
    const text = JSON.stringify({ type: 'roomState', room: state } satisfies ServerMessage);
    for (const socket of this.sockets.values()) {
      socket.sendText(text);
    }
  }

  private broadcastSnapshot(snapshot: Snapshot): void {
    if (this.sockets.size === 0) {
      return;
    }
    const bytes = encodeSnapshot(snapshot).slice();
    for (const socket of this.sockets.values()) {
      socket.sendBinary(bytes);
    }
  }
}
