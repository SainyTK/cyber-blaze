import type { ClientMessage, ServerMessage } from '@shared/types';
import Peer, { type DataConnection } from 'peerjs';
import { JOIN_TIMEOUT_MS, ROOM_PEER_PREFIX } from './constants';
import { peerErrorText } from './peer-errors';
import { openStreamChannel, type StreamChannel } from './stream-channel';

export interface GuestLinkEvents {
  message(message: ServerMessage): void;
  binary(bytes: Uint8Array): void;
  lost(reason: string): void;
}

export interface GuestLink {
  send(message: ClientMessage): void;
  sendBinary(bytes: Uint8Array<ArrayBuffer>): void;
  close(): void;
}

export class RoomNotFound extends Error {}

export function joinRoom(code: string, events: GuestLinkEvents): Promise<GuestLink> {
  return new Promise((resolve, reject) => {
    const peer = new Peer();
    let control: DataConnection | null = null;
    let stream: StreamChannel | null = null;
    let joined = false;
    let closed = false;

    const shutdown = (): void => {
      closed = true;
      window.clearTimeout(timer);
      stream?.close();
      control?.close();
      peer.destroy();
    };

    const fail = (error: Error): void => {
      if (closed) {
        return;
      }
      shutdown();
      if (joined) {
        events.lost(error.message);
      } else {
        reject(error);
      }
    };

    const timer = window.setTimeout(
      () => fail(new Error('The room did not answer')),
      JOIN_TIMEOUT_MS,
    );

    const link: GuestLink = {
      send(message) {
        if (control?.open) {
          control.send(message);
        }
      },
      sendBinary(bytes) {
        stream?.send(bytes);
      },
      close: shutdown,
    };

    peer.on('open', () => {
      const connection = peer.connect(ROOM_PEER_PREFIX + code, {
        reliable: true,
        serialization: 'json',
      });
      control = connection;
      connection.on('open', () => {
        stream = openStreamChannel(connection.peerConnection, (bytes) => events.binary(bytes));
        joined = true;
        window.clearTimeout(timer);
        resolve(link);
      });
      connection.on('data', (data) => events.message(data as ServerMessage));
      connection.on('close', () => fail(new Error('Lost the connection to the host')));
      connection.on('error', () => fail(new Error('Lost the connection to the host')));
    });
    peer.on('error', (error) => {
      if (error.type === 'peer-unavailable') {
        fail(new RoomNotFound(peerErrorText(error.type)));
        return;
      }
      if (joined && error.type !== 'webrtc') {
        return;
      }
      fail(new Error(peerErrorText(error.type)));
    });
  });
}
