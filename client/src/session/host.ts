import { PROTOCOL_VERSION, SNAPSHOT_INTERVAL_TICKS } from '@shared/constants';
import { binaryTag, decodeInputFrames, encodeSnapshot } from '@shared/net';
import { GameRoom } from '@shared/room';
import type {
  ClientMessage,
  GameEvent,
  InputFrame,
  LocalPlayerInfo,
  RoomErrorCode,
  RoomState,
  ServerMessage,
  Snapshot,
} from '@shared/types';
import { BINARY_TAG } from '@shared/types';
import { type BackgroundClock, startBackgroundClock } from '../services/background-clock';
import type { HostLink } from '../services/peer';
import {
  GUEST_JITTER_BUFFER_FRAMES,
  HEARTBEAT_MS,
  HOST_LEFT_TEXT,
  ROOM_CODE_ATTEMPTS,
  ROOM_ERROR_TEXT,
  SILENCE_LIMIT_MS,
} from './constants';
import { FixedSteps } from './fixed-steps';
import { randomRoomCode, randomSeed } from './room-code';
import type { RoomTransport, TransportHandlers } from './transport';

interface Guest {
  clientId: string | null;
  lastHeard: number;
}

export class HostTransport implements RoomTransport {
  readonly authoritativeLocally = true;
  readonly pausable = false;
  private readonly handlers: TransportHandlers;
  private readonly clientId = crypto.randomUUID().slice(0, 8);
  private readonly guests = new Map<string, Guest>();
  private readonly tokens = new Map<string, string>();
  private room: GameRoom | null = null;
  private link: HostLink | null = null;
  private closed = false;
  private heartbeat = 0;
  private clock: BackgroundClock | null = null;
  private steps: FixedSteps | null = null;
  private pendingSnapshot: Snapshot | null = null;
  private pendingEvents: GameEvent[] = [];
  private readonly onVisibility = (): void => this.syncClock();

  constructor(players: LocalPlayerInfo[], handlers: TransportHandlers) {
    this.handlers = handlers;
    handlers.onStatus('connecting', '');
    this.open(players).catch((error: unknown) => {
      if (!this.closed) {
        handlers.onStatus('failed', error instanceof Error ? error.message : String(error));
      }
    });
  }

  send(message: ClientMessage): void {
    const error = this.room?.handleMessage(this.clientId, message);
    if (error) {
      this.handlers.onError(error, ROOM_ERROR_TEXT[error]);
    }
  }

  sendInputs(localIndex: number, frames: InputFrame[]): void {
    this.room?.pushInput(this.clientId, localIndex, frames);
  }

  tick(): void {
    this.room?.tick();
  }

  close(): void {
    this.closed = true;
    window.clearInterval(this.heartbeat);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.clock?.stop();
    this.clock = null;
    for (const guestId of this.guests.keys()) {
      this.link?.send(guestId, { type: 'roomClosed', reason: HOST_LEFT_TEXT });
    }
    const link = this.link;
    this.link = null;
    window.setTimeout(() => link?.close(), 200);
  }

  private async open(players: LocalPlayerInfo[]): Promise<void> {
    const { openRoom, RoomCodeTaken } = await import('../services/peer');
    for (let attempt = 0; attempt < ROOM_CODE_ATTEMPTS; attempt += 1) {
      const code = randomRoomCode();
      try {
        const link = await openRoom(code, {
          message: (guestId, message) => this.receive(guestId, message),
          binary: (guestId, bytes) => this.receiveBinary(guestId, bytes),
          leave: (guestId) => this.forget(guestId),
          lost: (reason) => this.handlers.onStatus('failed', reason),
        });
        if (this.closed) {
          link.close();
          return;
        }
        this.start(code, link, players);
        return;
      } catch (error) {
        if (!(error instanceof RoomCodeTaken)) {
          throw error;
        }
      }
    }
    throw new Error('Could not open a room. Try again');
  }

  private start(code: string, link: HostLink, players: LocalPlayerInfo[]): void {
    this.link = link;
    this.room = new GameRoom(
      { code, seed: randomSeed() },
      {
        sendRoomState: (state) => this.publishRoomState(state),
        sendSnapshot: (snapshot) => this.publishSnapshot(snapshot),
      },
    );
    this.handlers.onWelcome(this.clientId);
    this.room.addClient(this.clientId, players, 0);
    this.handlers.onStatus('connected', '');
    this.room.tick();
    this.heartbeat = window.setInterval(() => this.checkGuests(), HEARTBEAT_MS);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.syncClock();
  }

  private syncClock(): void {
    if (document.hidden && !this.clock) {
      this.steps = new FixedSteps(performance.now());
      this.clock = startBackgroundClock(() => this.backgroundTick());
    } else if (!document.hidden && this.clock) {
      this.clock.stop();
      this.clock = null;
      this.steps = null;
    }
  }

  private backgroundTick(): void {
    const due = this.steps?.due(performance.now()) ?? 0;
    for (let step = 0; step < due; step += 1) {
      this.tick();
    }
  }

  private checkGuests(): void {
    const now = performance.now();
    for (const [guestId, guest] of this.guests) {
      if (now - guest.lastHeard > SILENCE_LIMIT_MS) {
        this.link?.drop(guestId);
      }
    }
  }

  private reply(guestId: string, message: ServerMessage): void {
    this.link?.send(guestId, message);
  }

  private refuse(guestId: string, code: RoomErrorCode): void {
    this.reply(guestId, { type: 'error', code, message: ROOM_ERROR_TEXT[code] });
  }

  private receive(guestId: string, message: ClientMessage): void {
    const room = this.room;
    if (!room) {
      return;
    }
    let guest = this.guests.get(guestId);
    if (!guest) {
      guest = { clientId: null, lastHeard: performance.now() };
      this.guests.set(guestId, guest);
    }
    guest.lastHeard = performance.now();
    if (message.type === 'ping') {
      this.reply(guestId, { type: 'pong', clientTime: message.clientTime });
      return;
    }
    if (message.type === 'joinRoom') {
      this.admit(room, guestId, guest, message);
      return;
    }
    if (!guest.clientId) {
      this.refuse(guestId, 'badRequest');
      return;
    }
    if (message.type === 'leaveRoom') {
      room.removeClient(guest.clientId);
      guest.clientId = null;
      this.link?.drop(guestId);
      return;
    }
    const error = room.handleMessage(guest.clientId, message);
    if (error) {
      this.refuse(guestId, error);
    }
  }

  private admit(
    room: GameRoom,
    guestId: string,
    guest: Guest,
    message: Extract<ClientMessage, { type: 'joinRoom' }>,
  ): void {
    if (message.version !== PROTOCOL_VERSION) {
      this.refuse(guestId, 'versionMismatch');
      return;
    }
    const token = message.sessionToken.slice(0, 64);
    let clientId = this.tokens.get(token);
    if (!clientId) {
      clientId = crypto.randomUUID().slice(0, 8);
      this.tokens.set(token, clientId);
    }
    for (const [otherId, other] of this.guests) {
      if (otherId !== guestId && other.clientId === clientId) {
        other.clientId = null;
        this.link?.drop(otherId);
      }
    }
    const error = room.addClient(clientId, message.players, GUEST_JITTER_BUFFER_FRAMES);
    if (error) {
      this.refuse(guestId, error);
      return;
    }
    guest.clientId = clientId;
    this.reply(guestId, { type: 'welcome', clientId, sessionToken: token });
    this.reply(guestId, { type: 'roomState', room: room.state });
  }

  private receiveBinary(guestId: string, bytes: Uint8Array): void {
    const clientId = this.guests.get(guestId)?.clientId;
    if (!clientId || binaryTag(bytes) !== BINARY_TAG.input) {
      return;
    }
    try {
      const decoded = decodeInputFrames(bytes);
      this.room?.pushInput(clientId, decoded.localIndex, decoded.frames);
    } catch {
      return;
    }
  }

  private forget(guestId: string): void {
    const clientId = this.guests.get(guestId)?.clientId;
    this.guests.delete(guestId);
    if (clientId) {
      this.room?.setClientConnected(clientId, false);
    }
  }

  private publishRoomState(state: RoomState): void {
    this.flushSnapshot();
    this.handlers.onRoomState(structuredClone(state));
    for (const [guestId, guest] of this.guests) {
      if (guest.clientId) {
        this.reply(guestId, { type: 'roomState', room: state });
      }
    }
  }

  private publishSnapshot(snapshot: Snapshot): void {
    this.handlers.onSnapshot(snapshot);
    this.pendingSnapshot = snapshot;
    this.pendingEvents.push(...snapshot.events);
    if (snapshot.tick % SNAPSHOT_INTERVAL_TICKS === 0) {
      this.flushSnapshot();
    }
  }

  private flushSnapshot(): void {
    const snapshot = this.pendingSnapshot;
    if (!snapshot) {
      return;
    }
    this.pendingSnapshot = null;
    const events = this.pendingEvents;
    this.pendingEvents = [];
    const bytes = encodeSnapshot({ ...snapshot, events }).slice();
    for (const [guestId, guest] of this.guests) {
      if (guest.clientId) {
        this.link?.sendBinary(guestId, bytes);
      }
    }
  }
}
