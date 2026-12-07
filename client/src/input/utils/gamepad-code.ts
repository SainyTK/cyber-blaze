export interface GamepadCode {
  kind: 'button' | 'axis';
  index: number;
  sign: number;
}

export interface GamepadReading {
  buttons: readonly { pressed: boolean }[];
  axes: readonly number[];
}

const BUTTON_PATTERN = /^button(\d+)$/;
const AXIS_PATTERN = /^axis(\d+)([+-])$/;

export function parseGamepadCode(code: string): GamepadCode | null {
  const button = BUTTON_PATTERN.exec(code);
  if (button) {
    return { kind: 'button', index: Number(button[1]), sign: 1 };
  }
  const axis = AXIS_PATTERN.exec(code);
  if (axis) {
    return { kind: 'axis', index: Number(axis[1]), sign: axis[2] === '+' ? 1 : -1 };
  }
  return null;
}

export function readGamepadCode(pad: GamepadReading, code: GamepadCode): number {
  if (code.kind === 'button') {
    return pad.buttons[code.index]?.pressed ? 1 : 0;
  }
  const value = pad.axes[code.index] ?? 0;
  return Math.min(1, Math.max(0, value * code.sign));
}

export function activeGamepadCodes(pad: GamepadReading, axisThreshold: number): string[] {
  const codes: string[] = [];
  pad.buttons.forEach((button, index) => {
    if (button.pressed) {
      codes.push(`button${index}`);
    }
  });
  pad.axes.forEach((value, index) => {
    if (value >= axisThreshold) {
      codes.push(`axis${index}+`);
    } else if (value <= -axisThreshold) {
      codes.push(`axis${index}-`);
    }
  });
  return codes;
}
