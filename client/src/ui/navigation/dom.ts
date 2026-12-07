import type { Box } from '../utils/spatial';
import { SHARED_CURSOR } from './types';

export const FOCUSABLE_SELECTOR = 'button, input, [data-nav]';
const LAYER_SELECTOR = '[data-nav-layer]';
const SEAT_SELECTOR = '[data-nav-seat]';
const TEXT_INPUT_TYPES = new Set(['text', 'search', 'url', 'tel', 'email', 'password', 'number']);

export function isFocusable(element: HTMLElement): boolean {
  if (element.dataset.nav === 'off') {
    return false;
  }
  if (element instanceof HTMLButtonElement || element instanceof HTMLInputElement) {
    if (element.disabled) {
      return false;
    }
  }
  return element.getClientRects().length > 0;
}

export function isTextInput(target: EventTarget | null): target is HTMLInputElement {
  return target instanceof HTMLInputElement && TEXT_INPUT_TYPES.has(target.type);
}

export function isRangeInput(target: EventTarget | null): target is HTMLInputElement {
  return target instanceof HTMLInputElement && target.type === 'range';
}

export function findActiveLayer(root: HTMLElement): HTMLElement | null {
  const layers = root.querySelectorAll<HTMLElement>(LAYER_SELECTOR);
  return layers.length > 0 ? layers[layers.length - 1] : null;
}

export function isSeatsLayer(layer: HTMLElement): boolean {
  return layer.dataset.navMode === 'seats';
}

export function collectCandidates(layer: HTMLElement): HTMLElement[] {
  return Array.from(layer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(isFocusable);
}

export function seatOf(element: HTMLElement): number {
  const region = element.closest<HTMLElement>(SEAT_SELECTOR);
  return region ? Number(region.dataset.navSeat) : SHARED_CURSOR;
}

export function seatIdsIn(layer: HTMLElement): number[] {
  const ids = new Set<number>();
  for (const region of layer.querySelectorAll<HTMLElement>(SEAT_SELECTOR)) {
    ids.add(Number(region.dataset.navSeat));
  }
  return Array.from(ids).sort((first, second) => first - second);
}

export function boxOf(element: HTMLElement): Box {
  const rect = element.getBoundingClientRect();
  return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
}

export function focusableFromEvent(event: Event, layer: HTMLElement): HTMLElement | null {
  if (!(event.target instanceof Element)) {
    return null;
  }
  const element = event.target.closest<HTMLElement>(FOCUSABLE_SELECTOR);
  if (!element || !layer.contains(element) || !isFocusable(element)) {
    return null;
  }
  return element;
}
