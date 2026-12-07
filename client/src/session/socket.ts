import { WEBSOCKET_PATH } from '@shared/constants';
import { binaryTag, decodeSnapshot, encodeInputFrames } from '@shared/net';
import type { ClientMessage, InputFrame, LocalPlayerInfo, ServerMessage } from '@shared/types';
import { BINARY_TAG } from '@shared/types';
import { readSessionValue, writeSessionValue } from '../services/storage';
import type { RoomTransport, TransportHandlers } from './transport';

const TOKEN_KEY = 'cyber-blaze-session';
const PING_INTERVAL_MS = 2000;
const RECONNECT_DELAYS_MS = [500, 1000, 2000, 3000, 5000];
const MAX_RECONNECT_ATTEMPTS = 12;

export interface SocketTarget {
  code: string | null;
  players: LocalPlayerInfo[];
}

function socketUrl(): string {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}${WEBSOCKET_PATH}`;
}

function sessionToken(): string {
  let token = readSessionValue(TOKEN_KEY);
  if (!token) {
    token = `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, '').slice(0, 48);
    writeSessionValue(TOKEN_KEY, token);
  }
  return token;
}

export class SocketTransport implements RoomTransport {
  readonly authoritativeLocally = false;
  private socket: WebSocket | null = null;
  private readonly handlers: TransportHandlers;
  private readonly target: SocketTarget;
  private closed = false;
  private attempts = 0;
  private joined = false;
  private pingTimer = 0;
  private reconnectTimer = 0;

  constructor(target: SocketTarget, handlers: TransportHandlers) {
    this.target = target;
    this.handlers = handlers;
    this.open();
  }

  setRoomCode(code: string): void {
    this.target.code = code;
  }

  setPlayers(players: LocalPlayerInfo[]): void {
    this.target.players = players;
  }

  send(message: ClientMessage): void {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
    }
  }

  sendInputs(localIndex: number, frames: InputFrame[]): void {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(encodeInputFrames(localIndex, frames).slice());
    }
  }

  tick(): void {
    return;
  }

  close(): void {
    this.closed = true;
    window.clearInterval(this.pingTimer);
    window.clearTimeout(this.reconnectTimer);
    if (this.socket) {
      this.send({ type: 'leaveRoom' });
      this.socket.close();
      this.socket = null;
    }
  }

  private open(): void {
    this.handlers.onStatus(this.joined ? 'reconnecting' : 'connecting', '');
    const socket = new WebSocket(socketUrl());
    socket.binaryType = 'arraybuffer';
    this.socket = socket;
    socket.onopen = () => {
      this.attempts = 0;
      const token = sessionToken();
      if (this.target.code) {
        this.send({
          type: 'joinRoom',
          code: this.target.code,
          players: this.target.players,
          sessionToken: token,
        });
      } else {
        this.send({ type: 'createRoom', players: this.target.players, sessionToken: token });
      }
      window.clearInterval(this.pingTimer);
      this.pingTimer = window.setInterval(() => {
        this.send({ type: 'ping', clientTime: performance.now() });
      }, PING_INTERVAL_MS);
    };
    socket.onmessage = (event) => {
      if (typeof event.data === 'string') {
        this.receive(JSON.parse(event.data) as ServerMessage);
        return;
      }
      const bytes = new Uint8Array(event.data as ArrayBuffer);
      if (binaryTag(bytes) === BINARY_TAG.snapshot) {
        this.handlers.onSnapshot(decodeSnapshot(bytes));
      }
    };
    socket.onclose = () => {
      window.clearInterval(this.pingTimer);
      if (this.closed) {
        return;
      }
      if (!this.joined || this.attempts >= MAX_RECONNECT_ATTEMPTS) {
        this.handlers.onStatus(
          'failed',
          this.joined ? 'Connection lost' : 'Could not reach the server',
        );
        return;
      }
      this.handlers.onStatus('reconnecting', '');
      const delay = RECONNECT_DELAYS_MS[Math.min(this.attempts, RECONNECT_DELAYS_MS.length - 1)];
      this.attempts += 1;
      this.reconnectTimer = window.setTimeout(() => this.open(), delay);
    };
  }

  private receive(message: ServerMessage): void {
    switch (message.type) {
      case 'welcome':
        writeSessionValue(TOKEN_KEY, message.sessionToken);
        this.handlers.onWelcome(message.clientId);
        break;
      case 'roomState':
        this.joined = true;
        this.target.code = message.room.code;
        this.handlers.onStatus('connected', '');
        this.handlers.onRoomState(message.room);
        break;
      case 'error':
        this.handlers.onError(message.code, message.message);
        if (!this.joined && (message.code === 'roomNotFound' || message.code === 'roomFull')) {
          this.closed = true;
          this.socket?.close();
          this.handlers.onStatus('failed', message.message);
        }
        break;
      case 'pong':
        this.handlers.onPing(performance.now() - message.clientTime);
        break;
      case 'roomClosed':
        this.closed = true;
        this.handlers.onStatus('failed', message.reason);
        break;
    }
  }
}
