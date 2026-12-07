import { INTENT_QUEUE_LIMIT } from '../constants/tuning';
import type { DeviceIntent, InputDeviceId, MenuIntent } from '../types';

function pushBounded<Entry>(queue: Entry[], entry: Entry): void {
  queue.push(entry);
  if (queue.length > INTENT_QUEUE_LIMIT) {
    queue.shift();
  }
}

export class IntentQueues {
  private readonly byDevice = new Map<InputDeviceId, MenuIntent[]>();
  private shared: DeviceIntent[] = [];

  push(device: InputDeviceId, intent: MenuIntent): void {
    let queue = this.byDevice.get(device);
    if (!queue) {
      queue = [];
      this.byDevice.set(device, queue);
    }
    pushBounded(queue, intent);
    pushBounded(this.shared, { device, intent });
  }

  drainDevice(device: InputDeviceId): MenuIntent[] {
    const queue = this.byDevice.get(device);
    if (!queue || queue.length === 0) {
      return [];
    }
    this.byDevice.delete(device);
    return queue;
  }

  drainShared(): DeviceIntent[] {
    const queue = this.shared;
    if (queue.length === 0) {
      return queue;
    }
    this.shared = [];
    return queue;
  }

  clearDevice(device: InputDeviceId): void {
    this.byDevice.delete(device);
  }
}
