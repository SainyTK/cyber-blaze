import { signal } from '@preact/signals';
import type { FocusRing } from './types';

export const focusRings = signal<FocusRing[]>([]);
export const focusKeys = signal<Record<number, string>>({});
export const activeSeat = signal<number>(0);
export const ringsVisible = signal<boolean>(true);
