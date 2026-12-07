import { randomUUID } from 'node:crypto';
import { binaryTag, decodeInputFrames } from '@shared/net';
import type { ClientMessage, RoomErrorCode, ServerMessage } from '@shared/types';
import { BINARY_TAG } from '@shared/types';
import type { WebSocket } from 'ws';
import type { HostedRoom, RoomSocket } from './hosted-room';
import type { RoomRegistry } from './registry';

const ERROR_TEXT: Record<RoomErrorCode, string> = {
  roomNotFound: 'No room with that code',
  roomFull: 'That room is full',
  badRequest: 'That action is not available right now',
  heroTaken: 'Another player already picked that hero',
  notHost: 'Only the host can do that',
};

export class SessionDirectory {
  private readonly clientIds = new Map<string, string>();

  resolve(sessionToken: string): { clientId: string; sessionToken: string } {
    const token = sessionToken.length >= 16 ? sessionToken.slice(0, 64) : randomUUID();
    let clientId = this.clientIds.get(token);
    if (!clientId) {
      clientId = randomUUID().slice(0, 8);
      this.clientIds.set(token, clientId);
    }
    return { clientId, sessionToken: token };
  }
}

export class Connection implements RoomSocket {
  private room: HostedRoom | null = null;
  private clientId = '';

  constructor(
    private readonly socket: WebSocket,
    private readonly registry: RoomRegistry,
    private readonly sessions: SessionDirectory,
    private readonly lagMs: number,
  ) {
    socket.on('message', (data, isBinary) => {
      const bytes = data as Buffer;
      const copy = isBinary ? new Uint8Array(bytes) : bytes.toString('utf8');
      this.delayed(() => this.receive(copy));
    });
    socket.on('close', () => this.closed());
    socket.on('error', () => this.closed());
  }

  sendText(text: string): void {
    this.delayed(() => {
      if (this.socket.readyState === this.socket.OPEN) {
        this.socket.send(text);
      }
    });
  }

  sendBinary(bytes: Uint8Array): void {
    this.delayed(() => {
      if (this.socket.readyState === this.socket.OPEN && this.socket.bufferedAmount < 1_000_000) {
        this.socket.send(bytes, { binary: true });
      }
    });
  }

  private delayed(task: () => void): void {
    if (this.lagMs > 0) {
      setTimeout(task, this.lagMs);
    } else {
      task();
    }
  }

  private reply(message: ServerMessage): void {
    this.sendText(JSON.stringify(message));
  }

  private fail(code: RoomErrorCode): void {
    this.reply({ type: 'error', code, message: ERROR_TEXT[code] });
  }

  private receive(data: Uint8Array | string): void {
    if (typeof data !== 'string') {
      if (this.room && binaryTag(data) === BINARY_TAG.input) {
        try {
          const decoded = decodeInputFrames(data);
          this.room.pushInput(this.clientId, decoded.localIndex, decoded.frames);
        } catch {
          this.fail('badRequest');
        }
      }
      return;
    }
    let message: ClientMessage;
    try {
      message = JSON.parse(data) as ClientMessage;
    } catch {
      this.fail('badRequest');
      return;
    }
    this.handle(message);
  }

  private handle(message: ClientMessage): void {
    if (message.type === 'ping') {
      this.reply({ type: 'pong', clientTime: message.clientTime, serverTick: 0 });
      return;
    }
    if (message.type === 'createRoom' || message.type === 'joinRoom') {
      if (this.room) {
        this.room.leave(this.clientId);
        this.room = null;
      }
      const session = this.sessions.resolve(message.sessionToken);
      const room =
        message.type === 'createRoom' ? this.registry.create() : this.registry.find(message.code);
      if (!room) {
        this.fail('roomNotFound');
        return;
      }
      this.clientId = session.clientId;
      this.reply({
        type: 'welcome',
        clientId: session.clientId,
        sessionToken: session.sessionToken,
      });
      const error = room.join(session.clientId, message.players, this);
      if (error) {
        this.fail(error);
        return;
      }
      this.room = room;
      return;
    }
    if (!this.room) {
      this.fail('badRequest');
      return;
    }
    if (message.type === 'leaveRoom') {
      this.room.leave(this.clientId);
      this.room = null;
      return;
    }
    const error = this.room.handleMessage(this.clientId, message);
    if (error) {
      this.fail(error);
    }
  }

  private closed(): void {
    if (this.room) {
      this.room.disconnect(this.clientId, this);
      this.room = null;
    }
  }
}
