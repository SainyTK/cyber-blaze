import type { ReadonlySignal } from '@preact/signals';
import { computed, signal } from '@preact/signals';
import { GAMEPAD_DEVICES, LOCAL_PLAYER_COUNT } from '../constants/actions';
import { DEFAULT_BINDINGS, GAMEPLAY_BLOCKED_CODES } from '../constants/default-bindings';
import { readStoredBindings, writeStoredBindings } from '../services/bindings-storage';
import { hasTouchScreen, isTouchOnlyDevice, isTypingTarget } from '../services/environment';
import { rumbleGamepad } from '../services/gamepads';
import { listenToWindow } from '../services/window-events';
import type {
  Bindings,
  BindingTarget,
  DeviceIntent,
  GameAction,
  InputDeviceId,
  InputSample,
  InputSystem,
  MenuIntent,
} from '../types';
import { cloneBindings, mergeStoredBindings, withRebind } from '../utils/bindings';
import { describePrimaryCode } from '../utils/describe-code';
import { CodeCapture } from './code-capture';
import type { DeviceReport } from './device-board';
import { DeviceBoard } from './device-board';
import { GamepadSource } from './gamepad-source';
import { IntentQueues } from './intent-queues';
import { KeyboardSource } from './keyboard-source';
import { TouchPad } from './touch-pad';

const KEYBOARD_DEVICES: readonly InputDeviceId[] = ['keyboard1', 'keyboard2'];
const META_CODES: readonly string[] = ['MetaLeft', 'MetaRight', 'OSLeft', 'OSRight'];
const SILENT_GESTURE_CODE = 'Escape';

function initialAssignments(touchOnly: boolean): (InputDeviceId | null)[] {
  const assignments: (InputDeviceId | null)[] = new Array(LOCAL_PLAYER_COUNT).fill(null);
  assignments[0] = touchOnly ? 'touch' : 'keyboard1';
  return assignments;
}

export class LocalInputSystem implements InputSystem {
  readonly touchPad: TouchPad;
  private readonly assigned = signal<(InputDeviceId | null)[]>([]);
  private readonly connected = signal<InputDeviceId[]>([]);
  private readonly bound = signal<Bindings>(DEFAULT_BINDINGS);
  private readonly touchAssigned = computed(() => this.assigned.value.includes('touch'));
  private readonly queues = new IntentQueues();
  private readonly capture = new CodeCapture();
  private readonly board: DeviceBoard;
  private readonly keyboard: KeyboardSource;
  private readonly gamepads: GamepadSource;
  private readonly joinHandlers = new Set<(device: InputDeviceId) => void>();
  private readonly gestureHandlers = new Set<() => void>();
  private readonly touchPresent = hasTouchScreen();
  private keyboardPresent: boolean;
  private connectedPads: InputDeviceId[] = [];
  private gestureSeen = false;
  private gameplayEnabled = true;
  private remapping = false;
  private stopListening: (() => void) | null = null;

  constructor() {
    const touchOnly = isTouchOnlyDevice();
    this.keyboardPresent = !touchOnly;
    this.assigned.value = initialAssignments(touchOnly);
    this.bound.value = mergeStoredBindings(DEFAULT_BINDINGS, readStoredBindings());
    this.board = new DeviceBoard(this.queues, (device) => this.joinPress(device));
    this.keyboard = new KeyboardSource({
      bindings: () => this.bound.peek(),
      secondSchemeAssigned: () => this.assigned.peek().includes('keyboard2'),
      report: (scheme, report) => this.deliver(scheme, report),
    });
    this.gamepads = new GamepadSource({
      bindings: () => this.bound.peek().gamepad,
      report: (device, report) => this.deliver(device, report),
      onButtonPress: () => this.gesture(),
    });
    this.touchPad = new TouchPad((report) => this.board.report('touch', report, performance.now()));
    this.publishConnected();
  }

  get assignments(): ReadonlySignal<(InputDeviceId | null)[]> {
    return this.assigned;
  }

  get connectedDevices(): ReadonlySignal<InputDeviceId[]> {
    return this.connected;
  }

  get touchActive(): ReadonlySignal<boolean> {
    return this.touchAssigned;
  }

  get bindings(): ReadonlySignal<Bindings> {
    return this.bound;
  }

  attach(): void {
    if (this.stopListening) {
      return;
    }
    this.stopListening = listenToWindow({
      keyDown: (event) => this.keyDown(event),
      keyUp: (event) => this.keyUp(event),
      release: () => this.releaseAll(),
      gesture: () => this.gesture(),
      gamepadChange: () => this.pollGamepads(),
    });
    this.pollGamepads();
  }

  detach(): void {
    if (!this.stopListening) {
      return;
    }
    this.stopListening();
    this.stopListening = null;
    this.capture.finish(null);
    this.releaseAll();
  }

  update(): void {
    this.pollGamepads();
    if (this.capture.target !== null) {
      this.capture.offerGamepadCodes(this.gamepads.activeCodes());
    }
    this.board.tick(performance.now());
  }

  assign(localIndex: number, device: InputDeviceId | null): void {
    const current = this.assigned.peek();
    if (localIndex < 0 || localIndex >= current.length || current[localIndex] === device) {
      return;
    }
    this.assigned.value = current.map((holder, index) => {
      if (index === localIndex) {
        return device;
      }
      return holder === device ? null : holder;
    });
    if (device) {
      this.queues.clearDevice(device);
    }
    this.keyboard.refresh();
  }

  sample(localIndex: number): InputSample {
    return this.board.sample(this.assigned.peek()[localIndex] ?? null, this.gameplayEnabled);
  }

  drainIntents(localIndex: number): MenuIntent[] {
    const device = this.assigned.peek()[localIndex];
    return device ? this.queues.drainDevice(device) : [];
  }

  drainDeviceIntents(): DeviceIntent[] {
    return this.queues.drainShared();
  }

  setGameplayEnabled(enabled: boolean): void {
    if (enabled && !this.gameplayEnabled) {
      this.board.ignoreHeldActions();
    }
    this.gameplayEnabled = enabled;
  }

  onUnassignedPress(handler: (device: InputDeviceId) => void): () => void {
    this.joinHandlers.add(handler);
    return () => {
      this.joinHandlers.delete(handler);
    };
  }

  onFirstGesture(handler: () => void): () => void {
    if (this.gestureSeen) {
      handler();
      return () => undefined;
    }
    this.gestureHandlers.add(handler);
    return () => {
      this.gestureHandlers.delete(handler);
    };
  }

  rebind(target: BindingTarget, action: GameAction, codes: string[]): void {
    this.storeBindings(withRebind(this.bound.peek(), target, action, codes));
  }

  captureNextCode(target: BindingTarget): Promise<string | null> {
    this.board.muted = true;
    return this.capture.start(target, this.gamepads.activeCodes()).finally(() => {
      this.board.muted = this.capture.target !== null;
    });
  }

  cancelCapture(): void {
    this.capture.finish(null);
  }

  resetBindings(): void {
    this.storeBindings(cloneBindings(DEFAULT_BINDINGS));
  }

  describeBinding(target: BindingTarget, action: GameAction): string {
    return describePrimaryCode(this.bound.value[target][action]);
  }

  rumble(localIndex: number, strength: number, milliseconds: number): void {
    const device = this.assigned.peek()[localIndex];
    const slot = device ? GAMEPAD_DEVICES.indexOf(device) : -1;
    if (slot >= 0) {
      rumbleGamepad(slot, strength, milliseconds);
    }
  }

  private storeBindings(bindings: Bindings): void {
    this.bound.value = bindings;
    writeStoredBindings(bindings);
    this.remapping = true;
    this.keyboard.refresh();
    this.pollGamepads();
    this.remapping = false;
  }

  private deliver(device: InputDeviceId, report: DeviceReport): void {
    if (this.remapping) {
      this.board.rebase(device, report);
      return;
    }
    this.board.report(device, report, performance.now());
  }

  private keyDown(event: KeyboardEvent): void {
    const code = event.code;
    if (!code || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    if (code !== SILENT_GESTURE_CODE) {
      this.gesture();
    }
    if (this.capture.target !== null) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) {
        this.capture.offerKey(code);
      }
      return;
    }
    if (isTypingTarget(event.target)) {
      return;
    }
    if (!this.keyboardPresent) {
      this.keyboardPresent = true;
      this.publishConnected();
    }
    if (this.blocksDefault(code)) {
      event.preventDefault();
    }
    if (!event.repeat) {
      this.keyboard.press(code);
    }
  }

  private keyUp(event: KeyboardEvent): void {
    const code = event.code;
    if (META_CODES.includes(code)) {
      this.keyboard.releaseAll();
      return;
    }
    const chorded = event.ctrlKey || event.metaKey || event.altKey;
    if (!chorded && !isTypingTarget(event.target) && this.blocksDefault(code)) {
      event.preventDefault();
    }
    this.keyboard.release(code);
  }

  private blocksDefault(code: string): boolean {
    if (!this.gameplayEnabled) {
      return false;
    }
    return this.keyboard.uses(code) || GAMEPLAY_BLOCKED_CODES.includes(code);
  }

  private releaseAll(): void {
    this.keyboard.releaseAll();
    this.touchPad.releaseAll();
  }

  private gesture(): void {
    if (this.gestureSeen) {
      return;
    }
    this.gestureSeen = true;
    const handlers = [...this.gestureHandlers];
    this.gestureHandlers.clear();
    for (const handler of handlers) {
      handler();
    }
  }

  private joinPress(device: InputDeviceId): void {
    if (this.assigned.peek().includes(device)) {
      return;
    }
    for (const handler of [...this.joinHandlers]) {
      handler(device);
    }
  }

  private pollGamepads(): void {
    const pads = this.gamepads.poll();
    if (pads.join() !== this.connectedPads.join()) {
      this.connectedPads = pads;
      this.publishConnected();
    }
  }

  private publishConnected(): void {
    this.connected.value = [
      ...(this.keyboardPresent ? KEYBOARD_DEVICES : []),
      ...this.connectedPads,
      ...(this.touchPresent ? (['touch'] as const) : []),
    ];
  }
}
