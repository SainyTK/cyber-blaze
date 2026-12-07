import { GameRoom } from '@shared/room';
import type { ClientMessage, InputFrame, LocalPlayerInfo } from '@shared/types';
import { ROOM_ERROR_TEXT } from './constants';
import type { RoomTransport, TransportHandlers } from './transport';

const LOCAL_CLIENT_ID = 'local';

export class LoopbackTransport implements RoomTransport {
  readonly authoritativeLocally = true;
  readonly pausable = true;
  private readonly room: GameRoom;
  private readonly handlers: TransportHandlers;

  constructor(players: LocalPlayerInfo[], handlers: TransportHandlers) {
    this.handlers = handlers;
    this.room = new GameRoom(
      { code: 'LOCAL', seed: (Date.now() ^ 0x5bd1e995) >>> 0 },
      {
        sendRoomState: (state) => handlers.onRoomState(structuredClone(state)),
        sendSnapshot: (snapshot) => handlers.onSnapshot(snapshot),
      },
    );
    handlers.onWelcome(LOCAL_CLIENT_ID);
    this.room.addClient(LOCAL_CLIENT_ID, players, 0);
    handlers.onStatus('connected', '');
    this.room.tick();
  }

  send(message: ClientMessage): void {
    const error = this.room.handleMessage(LOCAL_CLIENT_ID, message);
    if (error) {
      this.handlers.onError(error, ROOM_ERROR_TEXT[error]);
    }
  }

  sendInputs(localIndex: number, frames: InputFrame[]): void {
    this.room.pushInput(LOCAL_CLIENT_ID, localIndex, frames);
  }

  tick(): void {
    this.room.tick();
  }

  close(): void {
    this.room.removeClient(LOCAL_CLIENT_ID);
  }
}
