import { STREAM_BUFFER_LIMIT_BYTES, STREAM_CHANNEL_ID } from './constants';

export interface StreamChannel {
  send(bytes: Uint8Array<ArrayBuffer>): void;
  close(): void;
}

export function openStreamChannel(
  connection: RTCPeerConnection,
  receive: (bytes: Uint8Array) => void,
): StreamChannel {
  const channel = connection.createDataChannel('stream', {
    negotiated: true,
    id: STREAM_CHANNEL_ID,
    ordered: true,
    maxRetransmits: 0,
  });
  channel.binaryType = 'arraybuffer';
  channel.onmessage = (event) => {
    if (event.data instanceof ArrayBuffer) {
      receive(new Uint8Array(event.data));
    }
  };
  return {
    send(bytes) {
      if (channel.readyState === 'open' && channel.bufferedAmount < STREAM_BUFFER_LIMIT_BYTES) {
        channel.send(bytes);
      }
    },
    close() {
      channel.close();
    },
  };
}
