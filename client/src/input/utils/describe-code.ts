import { GAMEPAD_LABELS, KEY_LABELS, UNBOUND_LABEL } from '../constants/code-labels';

const PREFIXED_CODES: readonly [prefix: string, label: string][] = [
  ['Key', ''],
  ['Digit', ''],
  ['Numpad', 'NUM '],
  ['button', 'BUTTON '],
  ['axis', 'AXIS '],
];

export function describeCode(code: string): string {
  const known = KEY_LABELS[code] ?? GAMEPAD_LABELS[code];
  if (known) {
    return known;
  }
  for (const [prefix, label] of PREFIXED_CODES) {
    if (code.startsWith(prefix) && code.length > prefix.length) {
      return `${label}${code.slice(prefix.length).toUpperCase()}`;
    }
  }
  return code.replace(/([a-z])([A-Z])/g, '$1 $2').toUpperCase();
}

export function describePrimaryCode(codes: readonly string[]): string {
  const primary = codes[0];
  return primary === undefined ? UNBOUND_LABEL : describeCode(primary);
}
