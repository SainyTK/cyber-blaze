import { CLANG_PARTIALS, fm, GLASS_PARTIALS, metal, noise, sequence, sub, tone } from '../synth';
import type { SfxId } from '../types';
import { type SfxDefinition, sfx } from './definition';

const ICE_CRACKS: readonly number[] = [0, 0.035, 0.06, 0.11, 0.15, 0.22];

export const HERO_SKILL_SFX = {
  skillGaleRush: sfx('player', 1.4, [
    noise(0.45, [620, 6200], { attack: 0.18, decay: 0.24, q: 1.3 }),
    ...sequence(3, 0.07, (step, at) =>
      noise(0.4, [5200 + step * 700, 1900], { filter: 'highpass', at, attack: 0.01, decay: 0.06 }),
    ),
    tone(0.12, [410, 1650], { wave: 'triangle', attack: 0.2, decay: 0.15 }),
  ]),
  skillSkybreak: sfx('player', 1, [
    tone(0.22, [175, 1420], {
      wave: 'sawtooth',
      attack: 0.02,
      hold: 0.15,
      decay: 0.2,
      glide: 0.22,
    }),
    noise(0.45, [820, 7200], { attack: 0.2, decay: 0.2, q: 1.5 }),
    sub(0.6, [205, 62], { decay: 0.15 }),
    metal(0.26, 1320, { at: 0.2, decay: 0.55 }),
  ]),
  skillSuppressor: sfx('player', 1, [
    ...sequence(6, 0.046, (step, at) => [
      fm(0.34, [1120 + step * 60, 310], { ratio: 1.5, index: [5, 0], at, decay: 0.06 }),
      noise(0.16, 5000, { filter: 'highpass', at, decay: 0.018 }),
    ]),
    tone(0.12, [95, 130], { wave: 'sawtooth', attack: 0.03, hold: 0.2, decay: 0.08 }),
  ]),
  skillShrapnel: sfx('player', 0.8, [
    noise(0.6, [4300, 760], { decay: 0.2, q: 0.9 }),
    sub(0.45, [152, 48], { decay: 0.2, drive: 0.3 }),
    ...sequence(7, 0.031, (step, at) =>
      metal(0.22, 2450 + ((step * 5) % 7) * 330, { at: 0.05 + at, decay: 0.08, wave: 'square' }),
    ),
  ]),
  skillLanceDrive: sfx('player', 0.8, [
    tone(0.22, [138, 430], { wave: 'pulse', attack: 0.12, hold: 0.05, decay: 0.12 }),
    noise(0.55, [900, 5600], { attack: 0.14, decay: 0.15, q: 2.5 }),
    noise(0.6, 4200, { filter: 'highpass', at: 0.16, attack: 0.001, decay: 0.05 }),
    sub(0.45, [170, 55], { at: 0.16, decay: 0.16 }),
  ]),
  skillVaultBreaker: sfx('player', 0.75, [
    noise(0.35, [3100, 480], { attack: 0.1, decay: 0.1, q: 1.4 }),
    tone(0.12, [900, 220], { wave: 'triangle', attack: 0.05, decay: 0.16 }),
    sub(1, [172, 35], { at: 0.22, decay: 0.42, drive: 0.6 }),
    noise(0.7, [2100, 190], { color: 'brown', filter: 'lowpass', at: 0.22, decay: 0.36 }),
    metal(0.2, 415, { partials: CLANG_PARTIALS, at: 0.22, decay: 0.4 }),
  ]),
  skillReel: sfx('player', 1, [
    ...sequence(8, 0.035, (step, at) =>
      metal(0.2, 1520 - step * 42, { at, decay: 0.04, wave: 'square' }),
    ),
    tone(0.12, [920, 290], { wave: 'sawtooth', hold: 0.2, decay: 0.1, glide: 0.3 }),
    noise(0.7, 3300, { filter: 'highpass', at: 0.3, attack: 0.001, decay: 0.04 }),
    noise(0.2, [2200, 800], { at: 0.3, decay: 0.16 }),
  ]),
  skillMaelstrom: sfx('player', 1.2, [
    ...sequence(4, 0.11, (step, at) =>
      noise(0.45, [700 + step * 120, 3900 + step * 300], { at, attack: 0.05, decay: 0.1, q: 1.8 }),
    ),
    tone(0.14, [255, 345], {
      wave: 'triangle',
      attack: 0.05,
      hold: 0.38,
      decay: 0.15,
      vibrato: { rate: 9, cents: 320 },
    }),
    noise(0.35, [180, 420], {
      color: 'brown',
      filter: 'lowpass',
      attack: 0.1,
      hold: 0.3,
      decay: 0.2,
    }),
  ]),
  skillImpact: sfx('player', 0.65, [
    noise(0.7, 2800, { filter: 'highpass', attack: 0.001, decay: 0.04 }),
    noise(0.5, [2600, 460], { decay: 0.2, q: 0.9 }),
    metal(0.15, 905, { decay: 0.25, wave: 'square' }),
    sub(0.95, [162, 40], { decay: 0.3, drive: 0.4 }),
  ]),
  elementFire: sfx('player', 1.5, [
    noise(0.8, [400, 2400], { color: 'pink', attack: 0.06, decay: 0.42, q: 0.7 }),
    noise(0.4, [300, 900], { color: 'brown', filter: 'lowpass', attack: 0.08, decay: 0.46 }),
    noise(0.12, [3100, 6200], { filter: 'highpass', attack: 0.03, decay: 0.26 }),
    tone(0.06, [88, 142], { wave: 'sawtooth', attack: 0.05, decay: 0.3 }),
  ]),
  elementIce: sfx('player', 1.5, [
    ...sequence(ICE_CRACKS.length, 0, (step) =>
      metal(0.24, 1700 + ((step * 3) % 5) * 270, {
        partials: GLASS_PARTIALS,
        at: ICE_CRACKS[step],
        decay: 0.07 + step * 0.03,
      }),
    ),
    noise(0.2, 7200, { filter: 'highpass', decay: 0.15 }),
    tone(0.1, [2650, 2400], { wave: 'glass', decay: 0.4 }),
  ]),
  elementThunder: sfx('player', 0.85, [
    fm(0.5, [2450, 290], { ratio: 3.7, index: [12, 2], decay: 0.14 }),
    noise(0.5, [5200, 2000], { filter: 'highpass', attack: 0.001, decay: 0.1 }),
    noise(0.35, 6000, { filter: 'highpass', at: 0.055, attack: 0.001, decay: 0.05 }),
    tone(0.22, [112, 70], { wave: 'square', decay: 0.18 }),
  ]),
} satisfies Partial<Record<SfxId, SfxDefinition>>;
