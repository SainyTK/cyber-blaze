import { PROTOCOL_VERSION } from '@shared/constants';
import { binaryTag, decodeSnapshot, encodeInputFrames } from '@shared/net';
import type { ClientMessage, InputFrame, LocalPlayerInfo, ServerMessage } from '@shared/types';
import { BINARY_TAG } from '@shared/types';
import type { GuestLink } from '../services/peer';
import {
  FATAL_JOIN_ERRORS,
  HEARTBEAT_MS,
  HOST_LEFT_TEXT,
  MAX_RECONNECT_ATTEMPTS,
  RECONNECT_DELAYS_MS,
  SILENCE_LIMIT_MS,
} from './constants';
import { rememberSessionToken, sessionToken } from './session-token';
import type { RoomTransport, TransportHandlers } from './transport';

export class GuestTransport implements RoomTransport {
  readonly authoritativeLocally = false;
  readonly pausable = false;
  private readonly handlers: TransportHandlers;
  private readonly code: string;
  private readonly players: LocalPlayerInfo[];
  private link: GuestLink | null = null;
  private closed = false;
  private joined = false;
  private attempts = 0;
  private lastHeard = 0;
  private heartbeat = 0;
  private reconnectTimer = 0;

  constructor(code: string, players: LocalPlayerInfo[], handlers: TransportHandlers) {
    this.code = code;
    this.players = players;
    this.handlers = handlers;
    this.connect();
  }

  send(message: ClientMessage): void {
    this.link?.send(message);
  }

  sendInputs(localIndex: number, frames: InputFrame[]): void {
    this.link?.sendBinary(encodeInputFrames(localIndex, frames).slice());
  }

  tick(): void {
    return;
  }

  close(): void {
    this.closed = true;
    window.clearInterval(this.heartbeat);
    window.clearTimeout(this.reconnectTimer);
    const link = this.link;
    this.link = null;
    if (link) {
      link.send({ type: 'leaveRoom' });
      window.setTimeout(() => link.close(), 200);
    }
  }

  private connect(): void {
    this.handlers.onStatus(this.joined ? 'reconnecting' : 'connecting', '');
    this.open().catch((error: unknown) => {
      this.lose(error instanceof Error ? error.message : String(error));
    });
  }

  private async open(): Promise<void> {
    const { joinRoom, RoomNotFound } = await import('../services/peer');
    let link: GuestLink;
    try {
      link = await joinRoom(this.code, {
        message: (message) => this.receive(message),
        binary: (bytes) => this.receiveBinary(bytes),
        lost: (reason) => this.lose(reason),
      });
    } catch (error) {
      if (this.joined && error instanceof RoomNotFound) {
        this.fail(HOST_LEFT_TEXT);
        return;
      }
      throw error;
    }
    if (this.closed) {
      link.close();
      return;
    }
    this.link = link;
    this.lastHeard = performance.now();
    link.send({
      type: 'joinRoom',
      players: this.players,
      sessionToken: sessionToken(),
      version: PROTOCOL_VERSION,
    });
    window.clearInterval(this.heartbeat);
    this.heartbeat = window.setInterval(() => this.beat(), HEARTBEAT_MS);
  }

  private beat(): void {
    if (performance.now() - this.lastHeard > SILENCE_LIMIT_MS) {
      this.lose('Lost the connection to the host');
      return;
    }
    this.send({ type: 'ping', clientTime: performance.now() });
  }

  private lose(reason: string): void {
    if (this.closed) {
      return;
    }
    window.clearInterval(this.heartbeat);
    this.link?.close();
    this.link = null;
    if (!this.joined || this.attempts >= MAX_RECONNECT_ATTEMPTS) {
      this.fail(reason);
      return;
    }
    this.handlers.onStatus('reconnecting', '');
    const delay = RECONNECT_DELAYS_MS[Math.min(this.attempts, RECONNECT_DELAYS_MS.length - 1)];
    this.attempts += 1;
    this.reconnectTimer = window.setTimeout(() => this.connect(), delay);
  }

  private fail(reason: string): void {
    this.closed = true;
    window.clearInterval(this.heartbeat);
    this.link?.close();
    this.link = null;
    this.handlers.onStatus('failed', reason);
  }

  private receiveBinary(bytes: Uint8Array): void {
    this.lastHeard = performance.now();
    if (binaryTag(bytes) === BINARY_TAG.snapshot) {
      this.handlers.onSnapshot(decodeSnapshot(bytes));
    }
  }

  private receive(message: ServerMessage): void {
    this.lastHeard = performance.now();
    switch (message.type) {
      case 'welcome':
        rememberSessionToken(message.sessionToken);
        this.handlers.onWelcome(message.clientId);
        break;
      case 'roomState':
        this.joined = true;
        this.attempts = 0;
        this.handlers.onStatus('connected', '');
        this.handlers.onRoomState(message.room);
        break;
      case 'error':
        this.handlers.onError(message.code, message.message);
        if (!this.joined && FATAL_JOIN_ERRORS.has(message.code)) {
          this.fail(message.message);
        }
        break;
      case 'pong':
        this.handlers.onPing(performance.now() - message.clientTime);
        break;
      case 'roomClosed':
        this.fail(message.reason);
        break;
    }
  }
}
