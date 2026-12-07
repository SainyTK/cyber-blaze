import { CHIME_PARTIALS, fm, metal, noise, sequence, sub, tone } from '../synth';
import type { SfxId } from '../types';
import { type SfxDefinition, sfx } from './definition';

const REVIVE_NOTES: readonly number[] = [523, 698, 784, 1047, 1397];

export const HERO_BODY_SFX = {
  dash: sfx('player', 2.2, [
    noise(0.5, [480, 2900], { attack: 0.02, decay: 0.16, q: 1.2 }),
    noise(0.3, [950, 210], { color: 'pink', filter: 'lowpass', attack: 0.01, decay: 0.13 }),
    tone(0.1, [190, 95], { wave: 'sawtooth', attack: 0.01, decay: 0.1 }),
  ]),
  airDash: sfx('player', 1.8, [
    noise(0.45, [1250, 4900], { attack: 0.015, decay: 0.14, q: 2 }),
    noise(0.14, 6800, { filter: 'highpass', attack: 0.02, decay: 0.09 }),
    tone(0.12, [620, 1550], { attack: 0.01, decay: 0.1 }),
  ]),
  jump: sfx('player', 1.2, [
    tone(0.28, [215, 530], { wave: 'triangle', glide: 0.07, decay: 0.1 }),
    noise(0.14, 1500, { decay: 0.04, q: 1.5 }),
  ]),
  land: sfx('player', 0.8, [
    sub(0.5, [122, 54], { decay: 0.1 }),
    noise(0.3, [1250, 280], { color: 'pink', filter: 'lowpass', decay: 0.06 }),
  ]),
  wallKick: sfx('player', 1, [
    noise(0.32, 2250, { decay: 0.04, q: 2.2 }),
    tone(0.15, [300, 650], { wave: 'square', glide: 0.04, decay: 0.06 }),
    sub(0.32, [165, 78], { decay: 0.06 }),
  ]),
  heroHurt: sfx('critical', 1, [
    fm(0.5, [530, 175], { ratio: 0.52, index: [8, 2], decay: 0.2 }),
    noise(0.35, [2100, 680], { decay: 0.1, q: 1.1 }),
    tone(0.15, [330, 158], { wave: 'square', decay: 0.16 }),
  ]),
  heroDown: sfx('critical', 1, [
    tone(0.26, [660, 52], { wave: 'sawtooth', hold: 0.25, decay: 0.6, glide: 0.8 }),
    tone(0.2, [330, 27], { wave: 'pulse', hold: 0.25, decay: 0.6, glide: 0.8 }),
    fm(0.2, [880, 58], { ratio: 1.5, index: [4, 11], hold: 0.2, decay: 0.6 }),
    noise(0.2, [3100, 140], { color: 'pink', filter: 'lowpass', decay: 0.9 }),
    sub(0.6, [92, 30], { at: 0.72, decay: 0.32, drive: 0.3 }),
  ]),
  revive: sfx('critical', 1.3, [
    ...sequence(REVIVE_NOTES.length, 0.075, (step, at) =>
      metal(0.3, REVIVE_NOTES[step], { partials: CHIME_PARTIALS, at, decay: 0.5 }),
    ),
    tone(0.1, [300, 1250], { attack: 0.3, decay: 0.2 }),
    noise(0.07, [4200, 9000], { filter: 'highpass', attack: 0.32, decay: 0.3 }),
  ]),
  respawn: sfx('critical', 1, [
    tone(0.18, [110, 440], { wave: 'pulse', attack: 0.26, decay: 0.14 }),
    noise(0.3, [420, 5200], { attack: 0.28, decay: 0.12, q: 1.4 }),
    metal(0.3, 880, { partials: CHIME_PARTIALS, at: 0.3, decay: 0.55 }),
    sub(0.4, [125, 60], { at: 0.3, decay: 0.14 }),
  ]),
} satisfies Partial<Record<SfxId, SfxDefinition>>;
