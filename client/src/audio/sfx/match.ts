import { CHIME_PARTIALS, metal, noise, type SynthLayer, sequence, sub, tone } from '../synth';
import type { SfxId } from '../types';
import { type SfxDefinition, sfx } from './definition';

const WAVE_CLEAR_NOTES: readonly number[] = [587, 740, 880];
const SQUAD_WIPE_NOTES: readonly number[] = [415, 349, 277, 196];
const STAGE_CLEAR_NOTES: readonly number[] = [523, 659, 784, 1047];
const STAGE_CLEAR_CHORD: readonly number[] = [784, 1047, 1319];

function horn(freq: number, at: number, seconds: number): SynthLayer[] {
  const shape = { at, attack: 0.04, hold: seconds - 0.14, decay: 0.1, glide: 0.14 };
  return [
    tone(0.2, [freq * 0.9, freq], { wave: 'sawtooth', ...shape }),
    tone(0.16, [freq * 0.905, freq * 1.006], { wave: 'reed', ...shape }),
    tone(0.07, [freq * 1.8, freq * 2], { wave: 'pulse', ...shape }),
  ];
}

export const MATCH_SFX = {
  waveSiren: sfx('critical', 0.9, [
    ...horn(196, 0, 0.68),
    ...horn(262, 0.7, 0.8),
    noise(0.12, [300, 900], { color: 'pink', attack: 0.3, hold: 0.9, decay: 0.3, q: 0.7 }),
  ]),
  waveClear: sfx('critical', 1.2, [
    ...sequence(WAVE_CLEAR_NOTES.length, 0.08, (step, at) =>
      tone(0.18, WAVE_CLEAR_NOTES[step], { wave: 'pulse', at, hold: 0.04, decay: 0.1 }),
    ),
    tone(0.2, 1175, { wave: 'pulse', at: 0.24, hold: 0.2, decay: 0.38 }),
    tone(0.12, 880, { wave: 'reed', at: 0.24, hold: 0.2, decay: 0.38 }),
    metal(0.2, 2350, { partials: CHIME_PARTIALS, at: 0.24, decay: 0.6 }),
  ]),
  squadWipe: sfx('critical', 0.9, [
    ...sequence(SQUAD_WIPE_NOTES.length, 0.24, (step, at) => [
      tone(0.2, [SQUAD_WIPE_NOTES[step], SQUAD_WIPE_NOTES[step] * 0.94], {
        wave: 'sawtooth',
        at,
        hold: 0.14,
        decay: 0.22,
      }),
      tone(0.14, SQUAD_WIPE_NOTES[step] / 2, { wave: 'reed', at, hold: 0.14, decay: 0.22 }),
    ]),
    noise(0.3, [2400, 110], {
      color: 'pink',
      filter: 'lowpass',
      attack: 0.05,
      hold: 0.6,
      decay: 1.05,
    }),
    sub(0.7, [88, 30], { at: 0.96, decay: 0.75, drive: 0.4 }),
  ]),
  stageClear: sfx('critical', 0.9, [
    ...sequence(STAGE_CLEAR_NOTES.length, 0.11, (step, at) =>
      tone(0.18, STAGE_CLEAR_NOTES[step], { wave: 'pulse', at, hold: 0.05, decay: 0.1 }),
    ),
    ...STAGE_CLEAR_CHORD.map((freq) =>
      tone(0.13, freq, { wave: 'pulse', at: 0.5, attack: 0.01, hold: 0.45, decay: 0.7 }),
    ),
    tone(0.12, 262, { wave: 'reed', at: 0.5, attack: 0.01, hold: 0.45, decay: 0.7 }),
    metal(0.22, 2637, { partials: CHIME_PARTIALS, at: 0.5, decay: 0.9 }),
    noise(0.1, [3000, 9000], { filter: 'highpass', at: 0.3, attack: 0.2, decay: 0.5 }),
    sub(0.6, [130, 55], { at: 0.5, decay: 0.25 }),
  ]),
} satisfies Partial<Record<SfxId, SfxDefinition>>;
