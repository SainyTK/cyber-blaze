import type { ToneTimbre } from '../types';

const LEAD: ToneTimbre = {
  wave: 'pulse',
  duty: 0.25,
  level: 0.3,
  pan: 0,
  attack: 0.003,
  decay: 0.12,
  sustain: 0.75,
  release: 0.03,
  gate: 0.92,
  detuneCents: 0,
  vibratoCents: 12,
  vibratoHz: 5.8,
  vibratoDelay: 0.16,
  cutoff: 0,
  cutoffPeak: 0,
  cutoffDecay: 0.1,
  resonance: 0.7,
  echo: 0.28,
};

const HARMONY: ToneTimbre = {
  ...LEAD,
  duty: 0.5,
  level: 0.13,
  pan: 0.3,
  decay: 0.07,
  sustain: 0.5,
  release: 0.02,
  gate: 0.8,
  vibratoCents: 0,
  echo: 0.16,
};

const BASS: ToneTimbre = {
  ...LEAD,
  wave: 'saw',
  level: 0.42,
  attack: 0.002,
  decay: 0.09,
  sustain: 0.7,
  release: 0.015,
  gate: 0.85,
  vibratoCents: 0,
  cutoff: 320,
  cutoffPeak: 2400,
  cutoffDecay: 0.07,
  resonance: 2.5,
  echo: 0,
};

export function leadTimbre(overrides: Partial<ToneTimbre> = {}): ToneTimbre {
  return { ...LEAD, ...overrides };
}

export function harmonyTimbre(overrides: Partial<ToneTimbre> = {}): ToneTimbre {
  return { ...HARMONY, ...overrides };
}

export function bassTimbre(overrides: Partial<ToneTimbre> = {}): ToneTimbre {
  return { ...BASS, ...overrides };
}
