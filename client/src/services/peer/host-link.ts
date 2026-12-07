import type { ClientMessage, ServerMessage } from '@shared/types';
import Peer, { type DataConnection } from 'peerjs';
import { ROOM_PEER_PREFIX } from './constants';
import { peerErrorText } from './peer-errors';
import { openStreamChannel, type StreamChannel } from './stream-channel';

export interface HostLinkEvents {
  message(guestId: string, message: ClientMessage): void;
  binary(guestId: string, bytes: Uint8Array): void;
  leave(guestId: string): void;
  lost(reason: string): void;
}

export interface HostLink {
  send(guestId: string, message: ServerMessage): void;
  sendBinary(guestId: string, bytes: Uint8Array<ArrayBuffer>): void;
  drop(guestId: string): void;
  close(): void;
}

interface GuestChannels {
  control: DataConnection;
  stream: StreamChannel;
}

export class RoomCodeTaken extends Error {}

const SILENT_ERRORS = new Set([
  'peer-unavailable',
  'webrtc',
  'network',
  'server-error',
  'socket-closed',
]);

export function openRoom(code: string, events: HostLinkEvents): Promise<HostLink> {
  return new Promise((resolve, reject) => {
    const peer = new Peer(ROOM_PEER_PREFIX + code);
    const guests = new Map<string, GuestChannels>();
    let open = false;
    let closed = false;

    const forget = (guestId: string, control: DataConnection): void => {
      const guest = guests.get(guestId);
      if (!guest || guest.control !== control) {
        return;
      }
      guest.stream.close();
      guests.delete(guestId);
      if (!closed) {
        events.leave(guestId);
      }
    };

    const link: HostLink = {
      send(guestId, message) {
        const guest = guests.get(guestId);
        if (guest?.control.open) {
          guest.control.send(message);
        }
      },
      sendBinary(guestId, bytes) {
        guests.get(guestId)?.stream.send(bytes);
      },
      drop(guestId) {
        const guest = guests.get(guestId);
        if (guest) {
          guest.control.close();
          forget(guestId, guest.control);
        }
      },
      close() {
        closed = true;
        for (const guest of guests.values()) {
          guest.stream.close();
          guest.control.close();
        }
        guests.clear();
        peer.destroy();
      },
    };

    peer.on('open', () => {
      open = true;
      resolve(link);
    });
    peer.on('connection', (control) => {
      const guestId = control.peer;
      control.on('open', () => {
        const previous = guests.get(guestId);
        if (previous) {
          previous.control.close();
          forget(guestId, previous.control);
        }
        const stream = openStreamChannel(control.peerConnection, (bytes) =>
          events.binary(guestId, bytes),
        );
        guests.set(guestId, { control, stream });
      });
      control.on('data', (data) => {
        if (guests.get(guestId)?.control === control) {
          events.message(guestId, data as ClientMessage);
        }
      });
      control.on('close', () => forget(guestId, control));
      control.on('error', () => forget(guestId, control));
    });
    peer.on('error', (error) => {
      if (closed) {
        return;
      }
      if (!open) {
        closed = true;
        peer.destroy();
        reject(
          error.type === 'unavailable-id'
            ? new RoomCodeTaken()
            : new Error(peerErrorText(error.type)),
        );
        return;
      }
      if (!SILENT_ERRORS.has(error.type)) {
        events.lost(peerErrorText(error.type));
      }
    });
    peer.on('disconnected', () => {
      if (!closed && !peer.destroyed) {
        peer.reconnect();
      }
    });
  });
}
