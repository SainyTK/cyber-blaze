import type { DrumId } from '../types';

const REPEAT_GROUP = /\[([^[\]]*)\]\*(\d+)/;
const REPEATED_NAME = /^(.+)\*(\d+)$/;
const NOTE_TOKEN = /^([a-g])([#b]?)(\d)$/;

const SEMITONES: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };

const DRUM_LETTERS: Record<string, DrumId> = {
  k: 'kick',
  s: 'snare',
  g: 'ghostSnare',
  h: 'closedHat',
  o: 'openHat',
  t: 'tomHigh',
  m: 'tomMid',
  l: 'tomLow',
  c: 'crash',
};

export const HOLD_TOKEN = '-';
export const REST_TOKEN = '.';
const NORMAL_VELOCITY = 0.78;
const ACCENT_VELOCITY = 1;

export interface DrumHit {
  drum: DrumId;
  velocity: number;
}

function expandRepeats(text: string): string {
  let expanded = text;
  let match = REPEAT_GROUP.exec(expanded);
  while (match !== null) {
    const repeated = Array.from({ length: Number(match[2]) }, () => match?.[1] ?? '').join(' ');
    expanded = expanded.replace(match[0], repeated);
    match = REPEAT_GROUP.exec(expanded);
  }
  return expanded;
}

export function tokenizePattern(text: string): string[] {
  return expandRepeats(text)
    .split(/\s+/)
    .filter((token) => token !== '' && token !== '|');
}

export function expandPatternNames(names: string): string[] {
  const expanded: string[] = [];
  for (const entry of names.split(/\s+/)) {
    if (entry === '') {
      continue;
    }
    const match = REPEATED_NAME.exec(entry);
    const name = match === null ? entry : match[1];
    const count = match === null ? 1 : Number(match[2]);
    for (let index = 0; index < count; index += 1) {
      expanded.push(name);
    }
  }
  return expanded;
}

export function noteTokenToMidi(token: string): number | null {
  const match = NOTE_TOKEN.exec(token);
  if (match === null) {
    return null;
  }
  const accidental = match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0;
  return 12 * (Number(match[3]) + 1) + SEMITONES[match[1]] + accidental;
}

export function drumTokenToHits(token: string): DrumHit[] {
  const hits: DrumHit[] = [];
  for (const letter of token) {
    const drum = DRUM_LETTERS[letter.toLowerCase()];
    if (drum !== undefined) {
      const accented = letter !== letter.toLowerCase();
      hits.push({ drum, velocity: accented ? ACCENT_VELOCITY : NORMAL_VELOCITY });
    }
  }
  return hits;
}
