import { CLANG_PARTIALS, fm, metal, noise, sequence, sub, tone } from '../synth';
import type { SfxId } from '../types';
import { blast } from './blast';
import { type SfxDefinition, sfx } from './definition';

export const ENEMY_SFX = {
  rifleShot: sfx('chatter', 0.8, [
    noise(0.5, [2700, 880], { attack: 0.001, decay: 0.07, q: 1.5 }),
    tone(0.2, [710, 240], { wave: 'sawtooth', decay: 0.06 }),
    noise(0.2, 5600, { filter: 'highpass', attack: 0.001, decay: 0.015 }),
  ]),
  sniperLock: sfx('world', 0.6, [
    tone(0.18, [900, 3250], { attack: 0.05, hold: 0.5, decay: 0.08, glide: 0.6 }),
    tone(0.06, [450, 1625], { wave: 'pulse', attack: 0.05, hold: 0.5, decay: 0.08, glide: 0.6 }),
  ]),
  sniperShot: sfx('world', 0.5, [
    noise(0.9, 3000, { filter: 'highpass', attack: 0.001, decay: 0.04 }),
    fm(0.5, [1850, 190], { ratio: 2.2, index: [10, 0], decay: 0.18 }),
    noise(0.3, [1550, 400], { decay: 0.42, q: 0.8 }),
    sub(0.4, [142, 50], { decay: 0.2 }),
  ]),
  mineArm: sfx('world', 0.7, [
    ...sequence(4, 0.075, (step, at) =>
      tone(0.2, step === 3 ? 2640 : 1976, { wave: 'square', at, hold: 0.03, decay: 0.02 }),
    ),
  ]),
  mineBlast: sfx('world', 0.5, [
    ...blast({ size: 0.8, seconds: 0.3 }),
    metal(0.2, 1450, { decay: 0.14, wave: 'square' }),
  ]),
  bombBlast: sfx('world', 0.55, [
    ...blast({ size: 1.1, seconds: 0.45 }),
    fm(0.3, [210, 52], { ratio: 0.71, index: [9, 2], decay: 0.3 }),
  ]),
  enemyHit: sfx('chatter', 0.9, [
    noise(0.4, [3100, 1200], { attack: 0.001, decay: 0.04, q: 2 }),
    metal(0.2, 1320, { decay: 0.06, wave: 'square' }),
  ]),
  enemyDown: sfx('chatter', 0.55, [
    fm(0.4, [710, 118], { ratio: 1.37, index: [6, 9], decay: 0.2 }),
    noise(0.4, [2600, 400], { decay: 0.15, q: 0.9 }),
    sub(0.4, [132, 50], { decay: 0.12 }),
  ]),
  explosionSmall: sfx('world', 0.45, blast({ size: 0.7, seconds: 0.22 })),
  explosionLarge: sfx('world', 0.6, [
    ...blast({ size: 1.6, seconds: 0.8 }),
    noise(0.45, [320, 60], {
      color: 'brown',
      filter: 'lowpass',
      attack: 0.05,
      hold: 0.3,
      decay: 1.4,
    }),
    ...sequence(5, 0.11, (step, at) =>
      noise(0.16, 2400 - step * 300, { at: 0.25 + at, attack: 0.001, decay: 0.05, q: 3 }),
    ),
  ]),
  carrierSplit: sfx('world', 0.7, [
    metal(0.4, 482, { partials: CLANG_PARTIALS, decay: 0.3, wave: 'square' }),
    noise(0.4, [920, 4100], { attack: 0.03, decay: 0.2, q: 1.5 }),
    ...sequence(2, 0.06, (step, at) =>
      fm(0.3, [620 + step * 180, 220], { ratio: 1.5, index: [5, 0], at: 0.08 + at, decay: 0.08 }),
    ),
    sub(0.5, [140, 60], { decay: 0.14 }),
  ]),
} satisfies Partial<Record<SfxId, SfxDefinition>>;
