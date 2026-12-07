import { randomInt } from 'node:crypto';
import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from '@shared/constants';
import { HostedRoom } from './hosted-room';

export class RoomRegistry {
  private readonly rooms = new Map<string, HostedRoom>();

  get size(): number {
    return this.rooms.size;
  }

  create(): HostedRoom {
    let code = this.randomCode();
    while (this.rooms.has(code)) {
      code = this.randomCode();
    }
    const room = new HostedRoom(code, randomInt(1, 0x7fffffff));
    this.rooms.set(code, room);
    return room;
  }

  find(code: string): HostedRoom | null {
    return this.rooms.get(code.trim().toUpperCase()) ?? null;
  }

  tick(): void {
    for (const [code, room] of this.rooms) {
      room.tick();
      if (room.shouldClose) {
        this.rooms.delete(code);
      }
    }
  }

  private randomCode(): string {
    let code = '';
    for (let index = 0; index < ROOM_CODE_LENGTH; index += 1) {
      code += ROOM_CODE_ALPHABET[randomInt(ROOM_CODE_ALPHABET.length)];
    }
    return code;
  }
}
