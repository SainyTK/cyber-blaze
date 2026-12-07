import { signal } from '@preact/signals';
import { actions, overlay } from '@/store';
import type { Overlay } from '@/types/app';

const settingsReturn = signal<Overlay>('none');

export function openOverlay(next: Overlay): void {
  if (next === 'settings') {
    settingsReturn.value = overlay.value === 'pause' ? 'pause' : 'none';
  }
  actions.setOverlay(next);
}

export function closeOverlay(): void {
  const returnTo = overlay.value === 'settings' ? settingsReturn.value : 'none';
  settingsReturn.value = 'none';
  actions.setOverlay(returnTo);
}
