export function peerErrorText(type: string): string {
  switch (type) {
    case 'peer-unavailable':
      return 'No room with that code';
    case 'browser-incompatible':
      return 'This browser cannot play online';
    case 'network':
    case 'server-error':
    case 'socket-error':
    case 'socket-closed':
      return 'Could not reach the room server';
    case 'webrtc':
      return 'Could not connect to the room. Try another network';
    default:
      return 'Something went wrong with the room';
  }
}
