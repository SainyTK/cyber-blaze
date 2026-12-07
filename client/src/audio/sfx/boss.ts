import { CLANG_PARTIALS, fm, metal, noise, sequence, sub, tone } from '../synth';
import type { SfxId } from '../types';
import { blast } from './blast';
import { type SfxDefinition, sfx } from './definition';

const DOWN_BLASTS: readonly number[] = [0, 0.26, 0.55, 0.8, 1.2];
const PHASE_CHORD: readonly number[] = [110, 165, 233];

export const BOSS_SFX = {
  bossWarning: sfx('critical', 1, [
    ...sequence(6, 0.5, (_step, at) => [
      tone(0.2, [370, 523], {
        wave: 'sawtooth',
        at,
        attack: 0.01,
        hold: 0.3,
        decay: 0.08,
        glide: 0.3,
      }),
      tone(0.14, [262, 370], {
        wave: 'square',
        at,
        attack: 0.01,
        hold: 0.3,
        decay: 0.08,
        glide: 0.3,
      }),
      fm(0.12, [185, 262], { ratio: 3.5, index: [6, 6], at, attack: 0.01, hold: 0.3, decay: 0.08 }),
    ]),
  ]),
  bossIntro: sfx('critical', 0.7, [
    sub(1, [112, 28], { decay: 0.95, drive: 0.7 }),
    noise(0.6, [300, 1550], { color: 'brown', attack: 0.5, hold: 0.2, decay: 0.6, q: 0.7 }),
    fm(0.35, [72, 50], { ratio: 1.5, index: [2, 14], attack: 0.4, hold: 0.3, decay: 0.6 }),
    metal(0.3, 140, { partials: CLANG_PARTIALS, decay: 1.45, damping: 0.25 }),
  ]),
  bossStep: sfx('critical', 0.6, [
    sub(1, [96, 30], { decay: 0.3, drive: 0.5 }),
    noise(0.6, [520, 90], { color: 'brown', filter: 'lowpass', decay: 0.26 }),
    metal(0.12, 182, { partials: CLANG_PARTIALS, decay: 0.2, wave: 'square' }),
  ]),
  bossTelegraph: sfx('critical', 1.2, [
    tone(0.2, [330, 990], { wave: 'pulse', attack: 0.03, hold: 0.45, decay: 0.07, glide: 0.5 }),
    tone(0.12, [165, 495], { wave: 'sawtooth', attack: 0.03, hold: 0.45, decay: 0.07, glide: 0.5 }),
    fm(0.1, [660, 1980], { ratio: 0.5, index: [1, 5], attack: 0.03, hold: 0.45, decay: 0.07 }),
  ]),
  bossStrike: sfx('critical', 0.65, [
    noise(0.7, 2400, { filter: 'highpass', attack: 0.001, decay: 0.04 }),
    noise(0.8, [3600, 240], { color: 'pink', filter: 'lowpass', decay: 0.42 }),
    fm(0.32, [305, 58], { ratio: 0.71, index: [10, 2], decay: 0.26 }),
    metal(0.2, 265, { partials: CLANG_PARTIALS, decay: 0.4, wave: 'square' }),
    sub(1, [172, 34], { decay: 0.46, drive: 0.7 }),
  ]),
  bossStagger: sfx('critical', 0.7, [
    fm(0.42, [425, 88], { ratio: 1.41, index: [9, 3], hold: 0.1, decay: 0.5 }),
    metal(0.4, 262, { partials: CLANG_PARTIALS, decay: 0.62 }),
    noise(0.4, [3100, 500], { decay: 0.3, q: 0.9 }),
    sub(0.7, [140, 42], { decay: 0.3, drive: 0.3 }),
  ]),
  bossPhase: sfx('critical', 0.75, [
    noise(0.45, [300, 6200], { attack: 0.42, decay: 0.1, q: 1.3 }),
    tone(0.14, [82, 330], { wave: 'sawtooth', attack: 0.4, decay: 0.08 }),
    ...blast({ size: 1.4, seconds: 0.6, at: 0.45, gain: 0.9 }),
    ...PHASE_CHORD.map((freq) =>
      tone(0.13, freq, { wave: 'sawtooth', at: 0.45, attack: 0.01, hold: 0.3, decay: 0.55 }),
    ),
    metal(0.3, 208, { partials: CLANG_PARTIALS, at: 0.45, decay: 0.9, damping: 0.3 }),
  ]),
  bossDown: sfx('critical', 0.6, [
    ...sequence(DOWN_BLASTS.length, 0, (step) =>
      blast({ size: 0.9 + step * 0.12, seconds: 0.4, at: DOWN_BLASTS[step], gain: 0.75 }),
    ),
    ...blast({ size: 2, seconds: 1.3, at: 1.6 }),
    fm(0.3, [300, 40], { ratio: 1.41, index: [8, 3], hold: 1.2, decay: 1 }),
    noise(0.4, [400, 55], {
      color: 'brown',
      filter: 'lowpass',
      at: 1.6,
      attack: 0.05,
      hold: 0.5,
      decay: 1.6,
    }),
    metal(0.25, 122, { partials: CLANG_PARTIALS, at: 1.6, decay: 1.8, damping: 0.2 }),
  ]),
} satisfies Partial<Record<SfxId, SfxDefinition>>;
