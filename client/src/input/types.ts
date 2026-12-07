import type { ReadonlySignal } from '@preact/signals';
import type { ButtonName } from '@shared/types';

export type InputDeviceId =
  | 'keyboard1'
  | 'keyboard2'
  | 'gamepad0'
  | 'gamepad1'
  | 'gamepad2'
  | 'gamepad3'
  | 'touch';

export type GameAction =
  | ButtonName
  | 'build'
  | 'turret1'
  | 'turret2'
  | 'turret3'
  | 'turret4'
  | 'pause';

export type MenuIntent =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'confirm'
  | 'back'
  | 'pause'
  | 'turret1'
  | 'turret2'
  | 'turret3'
  | 'turret4';

export interface InputSample {
  buttons: number;
  buildHeld: boolean;
  aimX: number;
  aimY: number;
}

export interface DeviceIntent {
  device: InputDeviceId;
  intent: MenuIntent;
}

export type BindingTarget = 'keyboard1' | 'keyboard2' | 'gamepad';

export type Bindings = Record<BindingTarget, Record<GameAction, string[]>>;

export interface InputSystem {
  attach(): void;
  detach(): void;
  update(): void;
  readonly assignments: ReadonlySignal<(InputDeviceId | null)[]>;
  readonly connectedDevices: ReadonlySignal<InputDeviceId[]>;
  readonly touchActive: ReadonlySignal<boolean>;
  readonly bindings: ReadonlySignal<Bindings>;
  assign(localIndex: number, device: InputDeviceId | null): void;
  sample(localIndex: number): InputSample;
  drainIntents(localIndex: number): MenuIntent[];
  drainDeviceIntents(): DeviceIntent[];
  setGameplayEnabled(enabled: boolean): void;
  onUnassignedPress(handler: (device: InputDeviceId) => void): () => void;
  onFirstGesture(handler: () => void): () => void;
  rebind(target: BindingTarget, action: GameAction, codes: string[]): void;
  captureNextCode(target: BindingTarget): Promise<string | null>;
  resetBindings(): void;
  describeBinding(target: BindingTarget, action: GameAction): string;
  rumble(localIndex: number, strength: number, milliseconds: number): void;
}
