import { input } from '@/input';
import type { DeviceIntent, InputDeviceId } from '@/input/types';
import { actions, viewport } from '@/store';
import { type Box, boxDistance, type Direction, pickNeighbor } from '../utils/spatial';
import {
  boxOf,
  collectCandidates,
  findActiveLayer,
  focusableFromEvent,
  isRangeInput,
  isSeatsLayer,
  isTextInput,
  seatIdsIn,
  seatOf,
} from './dom';
import { adjustHandlerOf, layerHandlersOf } from './registry';
import { activeSeat, focusKeys, focusRings, ringsVisible } from './signals';
import { type FocusRing, SHARED_CURSOR } from './types';

interface Cursor {
  element: HTMLElement | null;
  box: Box | null;
}

interface LayerView {
  layer: HTMLElement;
  cursors: Map<number, Cursor>;
  candidates: HTMLElement[];
  seatsMode: boolean;
}

const INTENT_GUARD_MS = 250;
const DIRECTION_INTENTS: readonly string[] = ['up', 'down', 'left', 'right'];
const NATIVE_KEYS_BLOCKED = new Set([
  'Enter',
  ' ',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

const layerCursors = new WeakMap<HTMLElement, Map<number, Cursor>>();
const deviceGuards = new Map<InputDeviceId, number>();
let root: HTMLElement | null = null;
let currentView: LayerView | null = null;
let allGuardUntil = 0;
let keyboardGuardUntil = 0;
let keyboardCaptured = false;
let deviceSeen = false;
let publishedRings = '[]';
let publishedKeys = '{}';
let markedElements = new Set<HTMLElement>();

function isKeyboard(device: InputDeviceId): boolean {
  return device === 'keyboard1' || device === 'keyboard2';
}

function cursorsOf(layer: HTMLElement): Map<number, Cursor> {
  let cursors = layerCursors.get(layer);
  if (!cursors) {
    cursors = new Map();
    layerCursors.set(layer, cursors);
  }
  return cursors;
}

function ownCandidates(view: LayerView, cursorId: number): HTMLElement[] {
  if (!view.seatsMode) {
    return view.candidates;
  }
  return view.candidates.filter((element) => {
    const seat = seatOf(element);
    return seat === cursorId || seat === SHARED_CURSOR;
  });
}

function defaultTarget(view: LayerView, cursorId: number, own: HTMLElement[]): HTMLElement | null {
  const home = view.seatsMode ? own.filter((element) => seatOf(element) === cursorId) : own;
  const pool = home.length > 0 ? home : own;
  return pool.find((element) => element.dataset.navDefault !== undefined) ?? pool[0] ?? null;
}

function recoverTarget(view: LayerView, cursorId: number, cursor: Cursor, own: HTMLElement[]) {
  const lastBox = cursor.box;
  if (!lastBox || own.length === 0) {
    return defaultTarget(view, cursorId, own);
  }
  let nearest = own[0];
  let nearestDistance = Number.POSITIVE_INFINITY;
  for (const element of own) {
    const distance = boxDistance(lastBox, boxOf(element));
    if (distance < nearestDistance) {
      nearest = element;
      nearestDistance = distance;
    }
  }
  return nearest;
}

function readView(layer: HTMLElement): LayerView {
  const seatIds = isSeatsLayer(layer) ? seatIdsIn(layer) : [];
  const view: LayerView = {
    layer,
    cursors: cursorsOf(layer),
    candidates: collectCandidates(layer),
    seatsMode: seatIds.length > 0,
  };
  const cursorIds = view.seatsMode ? seatIds : [SHARED_CURSOR];
  for (const id of Array.from(view.cursors.keys())) {
    if (!cursorIds.includes(id)) {
      view.cursors.delete(id);
    }
  }
  for (const id of cursorIds) {
    let cursor = view.cursors.get(id);
    if (!cursor) {
      cursor = { element: null, box: null };
      view.cursors.set(id, cursor);
    }
    const own = ownCandidates(view, id);
    if (!cursor.element || !own.includes(cursor.element)) {
      cursor.element = recoverTarget(view, id, cursor, own);
    }
    if (cursor.element) {
      cursor.box = boxOf(cursor.element);
    }
  }
  return view;
}

function markFocused(focused: Set<HTMLElement>): void {
  for (const element of markedElements) {
    if (!focused.has(element)) {
      delete element.dataset.navFocused;
    }
  }
  for (const element of focused) {
    if (element.dataset.navFocused === undefined) {
      element.dataset.navFocused = '';
    }
  }
  markedElements = focused;
}

function publish(view: LayerView | null): void {
  const rings: FocusRing[] = [];
  const keys: Record<number, string> = {};
  const focused = new Set<HTMLElement>();
  if (view) {
    for (const [id, cursor] of view.cursors) {
      const element = cursor.element;
      if (!element) {
        continue;
      }
      if (ringsVisible.value) {
        focused.add(element);
      }
      keys[id] = element.dataset.nav ?? '';
      const rect = element.getBoundingClientRect();
      rings.push({
        cursor: id,
        left: Math.round(rect.left),
        top: Math.round(rect.top),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        color:
          id === SHARED_CURSOR ? '' : getComputedStyle(element).getPropertyValue('--player-color'),
      });
    }
  }
  markFocused(focused);
  const ringsJson = JSON.stringify(rings);
  if (ringsJson !== publishedRings) {
    publishedRings = ringsJson;
    focusRings.value = rings;
  }
  const keysJson = JSON.stringify(keys);
  if (keysJson !== publishedKeys) {
    publishedKeys = keysJson;
    focusKeys.value = keys;
  }
}

function placeCursor(cursor: Cursor, element: HTMLElement): void {
  cursor.element = element;
  cursor.box = boxOf(element);
  element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function moveCursor(view: LayerView, cursorId: number, direction: Direction): void {
  const cursor = view.cursors.get(cursorId);
  const origin = cursor?.element;
  if (!cursor || !origin) {
    return;
  }
  const adjust = adjustHandlerOf(origin);
  if (adjust && (direction === 'left' || direction === 'right')) {
    adjust(direction === 'left' ? -1 : 1);
    return;
  }
  const others = ownCandidates(view, cursorId).filter((element) => element !== origin);
  const index = pickNeighbor(boxOf(origin), others.map(boxOf), direction);
  if (index < 0) {
    return;
  }
  placeCursor(cursor, others[index]);
  actions.playUiSound('move');
}

function activateCursor(view: LayerView, cursorId: number): void {
  const element = view.cursors.get(cursorId)?.element;
  if (!element || isRangeInput(element)) {
    return;
  }
  if (isTextInput(element)) {
    element.focus();
    element.select();
    return;
  }
  element.click();
}

function cursorForDevice(view: LayerView, device: InputDeviceId): number | null {
  if (!view.seatsMode) {
    return SHARED_CURSOR;
  }
  const assignments = input.assignments.value;
  const assigned = assignments.indexOf(device);
  if (assigned >= 0 && view.cursors.has(assigned)) {
    return assigned;
  }
  const unclaimed = Array.from(view.cursors.keys())
    .sort((first, second) => first - second)
    .find((id) => !assignments[id]);
  return unclaimed ?? null;
}

function editingField(): HTMLInputElement | null {
  const active = document.activeElement;
  return isTextInput(active) ? active : null;
}

function handleIntent(view: LayerView, entry: DeviceIntent, now: number): boolean {
  if (now < allGuardUntil || now < (deviceGuards.get(entry.device) ?? 0)) {
    return false;
  }
  const field = editingField();
  if (isKeyboard(entry.device) && (field || keyboardCaptured || now < keyboardGuardUntil)) {
    return false;
  }
  const handlers = layerHandlersOf(view.layer);
  if (handlers?.onIntent?.(entry)) {
    return true;
  }
  const isDirection = DIRECTION_INTENTS.includes(entry.intent);
  if (!isDirection && entry.intent !== 'confirm' && entry.intent !== 'back') {
    return false;
  }
  deviceSeen = true;
  ringsVisible.value = true;
  const cursorId = cursorForDevice(view, entry.device);
  if (cursorId === null) {
    return false;
  }
  if (field && (!view.seatsMode || seatOf(field) === cursorId)) {
    field.blur();
  }
  if (cursorId !== SHARED_CURSOR) {
    activeSeat.value = cursorId;
  }
  if (entry.intent === 'confirm') {
    activateCursor(view, cursorId);
    return true;
  }
  if (entry.intent === 'back') {
    handlers?.onBack?.(cursorId);
    return true;
  }
  moveCursor(view, cursorId, entry.intent as Direction);
  return false;
}

export function tickNavigation(): void {
  if (!root) {
    return;
  }
  const layer = findActiveLayer(root);
  if (!layer) {
    currentView = null;
    publish(null);
    return;
  }
  if (!deviceSeen) {
    ringsVisible.value = !viewport.value.touch;
  }
  const resumed = currentView === null;
  const view = readView(layer);
  currentView = view;
  const intents = input.drainDeviceIntents();
  if (!resumed) {
    const now = performance.now();
    for (const entry of intents) {
      if (handleIntent(view, entry, now)) {
        break;
      }
    }
  }
  publish(view);
}

function pointCursorAt(event: PointerEvent): void {
  const view = currentView;
  if (!view) {
    return;
  }
  const region = event.target instanceof Element ? event.target.closest('[data-nav-seat]') : null;
  if (region instanceof HTMLElement && view.seatsMode) {
    activeSeat.value = Number(region.dataset.navSeat);
  }
  const element = focusableFromEvent(event, view.layer);
  if (!element) {
    return;
  }
  const cursorId = view.seatsMode ? seatOf(element) : SHARED_CURSOR;
  const cursor = view.cursors.get(cursorId);
  if (cursor) {
    cursor.element = element;
    cursor.box = boxOf(element);
  }
}

function onPointerOver(event: PointerEvent): void {
  if (event.pointerType !== 'mouse') {
    return;
  }
  deviceSeen = true;
  ringsVisible.value = true;
  pointCursorAt(event);
}

function onPointerDown(event: PointerEvent): void {
  if (event.pointerType === 'touch') {
    deviceSeen = true;
    ringsVisible.value = false;
  }
  pointCursorAt(event);
}

function onMouseDown(event: MouseEvent): void {
  if (event.target instanceof Element && event.target.closest('button')) {
    event.preventDefault();
  }
}

function onKey(event: KeyboardEvent): void {
  if (!currentView || isTextInput(event.target)) {
    return;
  }
  if (NATIVE_KEYS_BLOCKED.has(event.key)) {
    event.preventDefault();
  }
}

function onFocusOut(event: FocusEvent): void {
  if (isTextInput(event.target)) {
    keyboardGuardUntil = performance.now() + INTENT_GUARD_MS;
  }
}

export function attachNavigation(element: HTMLElement): () => void {
  root = element;
  element.addEventListener('pointerover', onPointerOver);
  element.addEventListener('pointerdown', onPointerDown);
  element.addEventListener('mousedown', onMouseDown);
  element.addEventListener('focusout', onFocusOut);
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);
  return () => {
    element.removeEventListener('pointerover', onPointerOver);
    element.removeEventListener('pointerdown', onPointerDown);
    element.removeEventListener('mousedown', onMouseDown);
    element.removeEventListener('focusout', onFocusOut);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('keyup', onKey);
    root = null;
    currentView = null;
    publish(null);
  };
}

export function guardAllIntents(): void {
  allGuardUntil = performance.now() + INTENT_GUARD_MS;
}

export function guardDevice(device: InputDeviceId): void {
  deviceGuards.set(device, performance.now() + INTENT_GUARD_MS);
}

export function setKeyboardCapture(captured: boolean): void {
  keyboardCaptured = captured;
  if (!captured) {
    keyboardGuardUntil = performance.now() + INTENT_GUARD_MS;
  }
}

export function navigateShared(direction: Direction): void {
  if (currentView) {
    deviceSeen = true;
    ringsVisible.value = true;
    moveCursor(currentView, SHARED_CURSOR, direction);
  }
}

export function activateShared(): void {
  if (currentView) {
    activateCursor(currentView, SHARED_CURSOR);
  }
}

export function focusElement(element: HTMLElement): void {
  if (!currentView) {
    return;
  }
  const cursorId = currentView.seatsMode ? seatOf(element) : SHARED_CURSOR;
  const cursor = currentView.cursors.get(cursorId);
  if (cursor) {
    placeCursor(cursor, element);
  }
}

export function focusSeatCursorOn(cursorId: number, element: HTMLElement): void {
  const cursor = currentView?.cursors.get(cursorId);
  if (cursor) {
    placeCursor(cursor, element);
  }
}
