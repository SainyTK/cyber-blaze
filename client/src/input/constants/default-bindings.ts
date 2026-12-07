import type { Bindings, BindingTarget } from '../types';

export const DEFAULT_BINDINGS: Bindings = {
  keyboard1: {
    left: ['KeyA', 'ArrowLeft'],
    right: ['KeyD', 'ArrowRight'],
    up: ['KeyW', 'ArrowUp'],
    down: ['KeyS', 'ArrowDown'],
    jump: ['Space'],
    dash: ['ShiftLeft'],
    attack: ['KeyJ'],
    shoot: ['KeyK'],
    skill1: ['KeyU'],
    skill2: ['KeyI'],
    build: ['KeyE'],
    turret1: ['Digit1'],
    turret2: ['Digit2'],
    turret3: ['Digit3'],
    turret4: ['Digit4'],
    pause: ['Escape'],
  },
  keyboard2: {
    left: ['ArrowLeft'],
    right: ['ArrowRight'],
    up: ['ArrowUp'],
    down: ['ArrowDown'],
    jump: ['Numpad0', 'ShiftRight'],
    dash: ['NumpadDecimal', 'Slash'],
    attack: ['Numpad1', 'Comma'],
    shoot: ['Numpad2', 'Period'],
    skill1: ['Numpad4', 'Semicolon'],
    skill2: ['Numpad5', 'Quote'],
    build: ['Numpad3', 'KeyL'],
    turret1: ['Numpad7', 'Digit7'],
    turret2: ['Numpad8', 'Digit8'],
    turret3: ['Numpad9', 'Digit9'],
    turret4: ['NumpadSubtract', 'Digit0'],
    pause: ['NumpadAdd', 'KeyP'],
  },
  gamepad: {
    left: ['axis0-', 'button14'],
    right: ['axis0+', 'button15'],
    up: ['axis1-', 'button12'],
    down: ['axis1+', 'button13'],
    jump: ['button0'],
    dash: ['button5', 'button7'],
    attack: ['button2'],
    shoot: ['button1'],
    skill1: ['button4'],
    skill2: ['button6'],
    build: ['button3'],
    turret1: ['button12'],
    turret2: ['button15'],
    turret3: ['button13'],
    turret4: ['button14'],
    pause: ['button9'],
  },
};

export const MENU_CODES: Record<BindingTarget, Record<'confirm' | 'back', readonly string[]>> = {
  keyboard1: {
    confirm: ['Enter', 'Space', 'KeyJ'],
    back: ['Escape', 'Backspace'],
  },
  keyboard2: {
    confirm: ['NumpadEnter', 'Numpad0', 'ShiftRight', 'Numpad1', 'Comma'],
    back: ['Numpad2', 'Period'],
  },
  gamepad: {
    confirm: ['button0'],
    back: ['button1'],
  },
};

export const CAPTURE_CANCEL_CODE = 'Escape';

export const BROWSER_MODIFIER_CODES: readonly string[] = [
  'ControlLeft',
  'ControlRight',
  'MetaLeft',
  'MetaRight',
  'AltLeft',
  'AltRight',
  'OSLeft',
  'OSRight',
];

export const GAMEPLAY_BLOCKED_CODES: readonly string[] = ['Tab'];
