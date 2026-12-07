import { signal } from '@preact/signals';
import { cancelCodeCapture, input } from '../system';
import type { BindingTarget, GameAction } from '../types';

export interface BindingSlot {
  target: BindingTarget;
  action: GameAction;
}

export const capturingSlot = signal<BindingSlot | null>(null);

export async function captureBinding(target: BindingTarget, action: GameAction): Promise<void> {
  const slot: BindingSlot = { target, action };
  capturingSlot.value = slot;
  const code = await input.captureNextCode(target);
  if (capturingSlot.peek() === slot) {
    capturingSlot.value = null;
  }
  if (code !== null) {
    input.rebind(target, action, [code]);
  }
}

export function cancelBindingCapture(): void {
  cancelCodeCapture();
}
