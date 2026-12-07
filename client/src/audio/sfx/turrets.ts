import {
  CHIME_PARTIALS,
  CLANG_PARTIALS,
  fm,
  GLASS_PARTIALS,
  metal,
  noise,
  sequence,
  sub,
  tone,
} from '../synth';
import type { SfxId } from '../types';
import { type SfxDefinition, sfx } from './definition';

export const TURRET_SFX = {
  pulseFire: sfx('chatter', 0.6, [
    ...sequence(2, 0.055, (_step, at) => [
      fm(0.34, [1850, 900], { ratio: 2, index: [3, 0], at, decay: 0.03 }),
      noise(0.16, 5200, { filter: 'highpass', at, attack: 0.001, decay: 0.018 }),
    ]),
  ]),
  mortarFire: sfx('chatter', 0.55, [
    noise(0.7, [920, 150], { color: 'brown', filter: 'lowpass', attack: 0.01, decay: 0.22 }),
    noise(0.8, [900, 350], { attack: 0.006, decay: 0.14 }),
    sub(0.5, [112, 44], { decay: 0.2 }),
  ]),
  mortarThump: sfx('world', 0.5, [
    sub(1, [122, 32], { decay: 0.5, drive: 0.5 }),
    noise(0.8, [620, 80], { color: 'brown', filter: 'lowpass', decay: 0.72 }),
    noise(0.35, [1850, 400], { decay: 0.15, q: 0.9 }),
  ]),
  coilCrack: sfx('chatter', 0.45, [
    noise(0.85, [8200, 3000], { filter: 'highpass', attack: 0.001, decay: 0.06 }),
    fm(0.4, [3250, 500], { ratio: 4.3, index: [15, 3], decay: 0.12 }),
    ...sequence(3, 0.034, (step, at) =>
      noise(0.4 - step * 0.1, 6400, {
        filter: 'highpass',
        at: 0.03 + at,
        attack: 0.001,
        decay: 0.03,
      }),
    ),
    tone(0.14, [104, 96], { wave: 'square', decay: 0.15 }),
  ]),
  barrierHit: sfx('chatter', 0.6, [
    metal(0.4, 1900, { partials: GLASS_PARTIALS, decay: 0.26 }),
    noise(0.4, 3550, { attack: 0.001, decay: 0.05, q: 3 }),
    sub(0.3, [182, 90], { decay: 0.08 }),
  ]),
  barrierDown: sfx('world', 0.9, [
    tone(0.24, [1420, 190], { wave: 'glass', hold: 0.1, decay: 0.4, glide: 0.4 }),
    ...sequence(5, 0.045, (step, at) =>
      metal(0.22, 2400 - step * 260, { partials: GLASS_PARTIALS, at, decay: 0.16 }),
    ),
    noise(0.3, [6200, 1500], { filter: 'highpass', decay: 0.4 }),
  ]),
  barrierUp: sfx('world', 0.7, [
    tone(0.24, [300, 1520], { wave: 'glass', attack: 0.05, hold: 0.2, decay: 0.25, glide: 0.3 }),
    noise(0.2, [820, 5200], { attack: 0.25, decay: 0.1, q: 1.6 }),
    metal(0.3, 1760, { partials: GLASS_PARTIALS, at: 0.28, decay: 0.5 }),
  ]),
  podLand: sfx('world', 0.55, [
    noise(0.5, 3000, { filter: 'highpass', attack: 0.001, decay: 0.04 }),
    noise(0.7, [5200, 300], { color: 'pink', filter: 'lowpass', decay: 0.3 }),
    metal(0.65, 212, { partials: CLANG_PARTIALS, decay: 0.6, wave: 'square' }),
    sub(0.85, [142, 30], { decay: 0.46, drive: 0.7 }),
  ]),
  turretUnfold: sfx('world', 1.2, [
    ...sequence(5, 0.07, (step, at) => [
      noise(0.35, 2600, { at, attack: 0.001, decay: 0.03, q: 4 }),
      tone(0.14, 240 + step * 32, { wave: 'square', at, decay: 0.04 }),
    ]),
    tone(0.1, [182, 425], {
      wave: 'sawtooth',
      attack: 0.02,
      hold: 0.3,
      decay: 0.08,
      vibrato: { rate: 38, cents: 60 },
    }),
  ]),
  turretOnline: sfx('world', 1.2, [
    ...sequence(3, 0.07, (step, at) =>
      tone(0.18, 880 * 1.5 ** step, { wave: 'pulse', at, hold: 0.03, decay: 0.05 }),
    ),
    fm(0.12, [1760, 3520], { ratio: 0.5, index: [2, 0], at: 0.14, decay: 0.2 }),
  ]),
  turretUpgrade: sfx('player', 1.4, [
    ...sequence(3, 0.065, (step, at) =>
      tone(0.17, 659 * 1.26 ** step, { wave: 'pulse', at, hold: 0.03, decay: 0.07 }),
    ),
    tone(0.1, [220, 440], { wave: 'sawtooth', attack: 0.04, hold: 0.12, decay: 0.08 }),
    metal(0.28, 1976, { partials: CHIME_PARTIALS, at: 0.19, decay: 0.5 }),
    noise(0.07, [4200, 9000], { filter: 'highpass', at: 0.19, attack: 0.05, decay: 0.25 }),
  ]),
  turretSell: sfx('player', 1.3, [
    tone(0.17, 988, { wave: 'pulse', hold: 0.03, decay: 0.05 }),
    tone(0.17, 659, { wave: 'pulse', at: 0.07, hold: 0.03, decay: 0.08 }),
    metal(0.3, 2420, { at: 0.13, decay: 0.22 }),
    metal(0.2, 3140, { at: 0.17, decay: 0.2 }),
  ]),
  turretOffline: sfx('world', 1, [
    ...sequence(3, 0.06, (step, at) =>
      noise(0.5 - step * 0.12, 5600, { filter: 'highpass', at, attack: 0.001, decay: 0.03 }),
    ),
    tone(0.24, [510, 48], { wave: 'sawtooth', hold: 0.1, decay: 0.45, glide: 0.5 }),
    tone(0.14, [255, 24], { wave: 'pulse', hold: 0.1, decay: 0.45, glide: 0.5 }),
  ]),
  buildDenied: sfx('player', 0.6, [
    ...sequence(2, 0.13, (_step, at) => [
      tone(0.22, 165, { wave: 'reed', at, attack: 0.005, hold: 0.06, decay: 0.04 }),
      tone(0.14, 110, { wave: 'square', at, attack: 0.005, hold: 0.06, decay: 0.04 }),
    ]),
  ]),
} satisfies Partial<Record<SfxId, SfxDefinition>>;
