import type { InputSystem } from '../types';
import { LocalInputSystem } from './local-input-system';

const system = new LocalInputSystem();

export const input: InputSystem = system;
export const touchPad = system.touchPad;

export function cancelCodeCapture(): void {
  system.cancelCapture();
}
