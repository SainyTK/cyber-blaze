import { CLANG_PARTIALS, fm, metal, noise, type SynthLayer, sub, tone } from '../synth';
import type { SfxId } from '../types';
import { type SfxDefinition, sfx } from './definition';

interface Whoosh {
  edge: number;
  seconds: number;
  weight: number;
  rising: boolean;
}

function whoosh({ edge, seconds, weight, rising }: Whoosh): SynthLayer[] {
  const low = edge * 0.45;
  const high = edge * 2.6;
  return [
    noise(0.5 * weight, rising ? [low, high] : [high, low], {
      attack: seconds * 0.3,
      decay: seconds,
      q: 1.6,
    }),
    noise(0.16 * weight, [edge * 3.2, edge * 1.4], {
      filter: 'highpass',
      attack: seconds * 0.2,
      decay: seconds * 0.7,
      q: 0.5,
    }),
    tone(0.13 * weight, rising ? [edge * 0.4, edge * 0.85] : [edge * 0.85, edge * 0.4], {
      wave: 'triangle',
      attack: seconds * 0.25,
      decay: seconds * 0.8,
    }),
  ];
}

export const HERO_ATTACK_SFX = {
  swing1: sfx('player', 1.7, whoosh({ edge: 1500, seconds: 0.11, weight: 1, rising: true })),
  swing2: sfx('player', 1.6, whoosh({ edge: 1280, seconds: 0.12, weight: 1, rising: false })),
  swing3: sfx('player', 1.45, [
    ...whoosh({ edge: 940, seconds: 0.16, weight: 1.25, rising: true }),
    sub(0.12, [130, 70], { attack: 0.02, decay: 0.12 }),
  ]),
  swingHeavy: sfx('player', 1.3, [
    ...whoosh({ edge: 680, seconds: 0.26, weight: 1.5, rising: false }),
    noise(0.25, [260, 900], { color: 'brown', filter: 'lowpass', attack: 0.06, decay: 0.24 }),
    sub(0.22, [150, 55], { attack: 0.03, decay: 0.22 }),
  ]),
  whipCrack: sfx('player', 0.8, [
    noise(0.3, [700, 5200], { attack: 0.028, decay: 0.012, q: 2 }),
    noise(0.9, 3400, { filter: 'highpass', at: 0.03, attack: 0.001, decay: 0.035 }),
    tone(0.3, [2600, 520], { wave: 'square', at: 0.03, attack: 0.001, decay: 0.03 }),
    noise(0.22, [2400, 900], { at: 0.035, decay: 0.2, q: 0.8 }),
  ]),
  spearThrust: sfx('player', 1.5, [
    noise(0.55, [2300, 5400], { attack: 0.012, decay: 0.07, q: 2.6 }),
    noise(0.2, 6400, { filter: 'highpass', attack: 0.008, decay: 0.05 }),
    tone(0.12, [640, 1500], { wave: 'triangle', attack: 0.01, decay: 0.05 }),
  ]),
  slashHit: sfx('player', 0.6, [
    noise(0.7, 2600, { filter: 'highpass', attack: 0.001, decay: 0.035 }),
    noise(0.65, [3400, 850], { decay: 0.1, q: 1.2 }),
    metal(0.14, 1750, { decay: 0.08, wave: 'square' }),
    sub(0.42, [155, 52], { decay: 0.14 }),
  ]),
  slashHitHeavy: sfx('player', 0.6, [
    noise(0.75, 2200, { filter: 'highpass', attack: 0.001, decay: 0.04 }),
    noise(0.6, [1500, 260], { color: 'brown', filter: 'lowpass', decay: 0.18 }),
    tone(0.22, [230, 62], { wave: 'square', decay: 0.1 }),
    metal(0.16, 1240, { decay: 0.12, wave: 'square' }),
    sub(0.85, [135, 36], { decay: 0.32, drive: 0.5 }),
  ]),
  shieldClang: sfx('player', 0.8, [
    noise(0.5, 3200, { filter: 'highpass', attack: 0.001, decay: 0.03 }),
    metal(0.6, 620, { partials: CLANG_PARTIALS, decay: 0.75, damping: 0.35 }),
    metal(0.2, 1870, { decay: 0.4 }),
    sub(0.35, [180, 80], { decay: 0.08 }),
  ]),
  shot: sfx('player', 0.8, [
    fm(0.4, [1450, 360], { ratio: 1.5, index: [4, 0], decay: 0.09 }),
    tone(0.12, [520, 180], { wave: 'triangle', decay: 0.07 }),
    noise(0.2, 4800, { filter: 'highpass', decay: 0.02 }),
  ]),
  chargedShot1: sfx('player', 0.8, [
    fm(0.5, [920, 210], { ratio: 2, index: [10, 1], decay: 0.24 }),
    noise(0.4, [3200, 560], { decay: 0.2, q: 1.2 }),
    sub(0.55, [165, 58], { decay: 0.18 }),
  ]),
  chargedShot2: sfx('player', 0.6, [
    fm(0.55, [1240, 135], { ratio: 1.41, index: [14, 1], decay: 0.42 }),
    tone(0.2, [440, 104], { wave: 'sawtooth', decay: 0.36 }),
    noise(0.5, [5200, 480], { decay: 0.38, q: 0.9 }),
    noise(0.5, 3000, { filter: 'highpass', attack: 0.001, decay: 0.04 }),
    sub(0.85, [185, 40], { decay: 0.36, drive: 0.4 }),
  ]),
  shotHit: sfx('chatter', 0.7, [
    noise(0.4, 4200, { filter: 'highpass', attack: 0.001, decay: 0.025 }),
    tone(0.2, [2300, 1150], { decay: 0.03 }),
  ]),
} satisfies Partial<Record<SfxId, SfxDefinition>>;
