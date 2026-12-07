import { metal, noise, sequence, sub, tone } from '../synth';
import type { SfxId } from '../types';
import { type SfxDefinition, sfx } from './definition';

export const UI_SFX = {
  uiMove: sfx('player', 1.6, [
    tone(0.16, 1320, { wave: 'pulse', decay: 0.04 }),
    noise(0.05, 5200, { filter: 'highpass', decay: 0.015 }),
  ]),
  uiSelect: sfx('player', 1.6, [
    tone(0.17, 880, { wave: 'pulse', decay: 0.05 }),
    tone(0.17, 1320, { wave: 'pulse', at: 0.045, decay: 0.11 }),
    tone(0.06, 2640, { at: 0.045, decay: 0.08 }),
  ]),
  uiBack: sfx('player', 1.6, [
    tone(0.17, 740, { wave: 'pulse', decay: 0.05 }),
    tone(0.15, 494, { wave: 'pulse', at: 0.045, decay: 0.1 }),
  ]),
  uiReady: sfx('player', 1, [
    ...sequence(3, 0.06, (step, at) =>
      tone(0.16, 659 * 1.335 ** step, { wave: 'pulse', at, hold: 0.02, decay: 0.09 }),
    ),
    metal(0.14, 2350, { at: 0.12, decay: 0.35 }),
    sub(0.12, [140, 70], { at: 0.12, decay: 0.1 }),
  ]),
  uiDenied: sfx('player', 0.7, [
    ...sequence(2, 0.11, (_step, at) => [
      tone(0.2, 185, { wave: 'square', at, hold: 0.045, decay: 0.04 }),
      tone(0.16, 139, { wave: 'triangle', at, hold: 0.045, decay: 0.04 }),
    ]),
  ]),
  rankStamp: sfx('critical', 0.6, [
    noise(0.5, 3600, { filter: 'highpass', decay: 0.03 }),
    noise(0.6, [4200, 380], { color: 'pink', filter: 'lowpass', decay: 0.14 }),
    sub(0.9, [150, 44], { decay: 0.24, drive: 0.5 }),
    metal(0.22, 700, { decay: 0.4 }),
  ]),
  upgradeBuy: sfx('player', 1.2, [
    metal(0.26, 1760, { decay: 0.18 }),
    metal(0.26, 2637, { at: 0.07, decay: 0.3 }),
    tone(0.12, [880, 1760], { wave: 'triangle', glide: 0.09, decay: 0.16 }),
    noise(0.05, [5000, 9000], { filter: 'highpass', at: 0.07, attack: 0.04, decay: 0.16 }),
  ]),
  countdownTick: sfx('critical', 0.8, [
    tone(0.2, 988, { wave: 'square', hold: 0.03, decay: 0.05 }),
    tone(0.1, 1976, { hold: 0.02, decay: 0.07 }),
  ]),
} satisfies Partial<Record<SfxId, SfxDefinition>>;
