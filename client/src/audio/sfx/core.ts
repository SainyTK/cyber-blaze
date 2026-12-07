import { CLANG_PARTIALS, fm, metal, noise, sequence, sub, tone } from '../synth';
import type { SfxId } from '../types';
import { blast } from './blast';
import { type SfxDefinition, sfx } from './definition';

const SURGE_SECONDS = 3.2;
const SURGE_PIPS = 12;
const SURGE_PIP_SHRINK = 0.8;

function surgePipTime(step: number): number {
  const progress = (1 - SURGE_PIP_SHRINK ** step) / (1 - SURGE_PIP_SHRINK ** SURGE_PIPS);
  return (SURGE_SECONDS - 0.1) * progress;
}

export const CORE_SFX = {
  coreHit: sfx('critical', 0.7, [
    noise(0.4, [3000, 600], { attack: 0.001, decay: 0.1, q: 0.9 }),
    metal(0.5, 330, { partials: CLANG_PARTIALS, decay: 0.42 }),
    tone(0.12, [990, 660], { wave: 'square', decay: 0.12 }),
    sub(0.6, [132, 50], { decay: 0.26, drive: 0.4 }),
  ]),
  coreAlarm: sfx('critical', 1, [
    ...sequence(2, 0.3, (_step, at) => [
      tone(0.2, 740, { wave: 'square', at, hold: 0.09, decay: 0.03 }),
      tone(0.2, 587, { wave: 'square', at: at + 0.13, hold: 0.09, decay: 0.05 }),
      tone(0.08, 1480, { at, hold: 0.09, decay: 0.03 }),
    ]),
  ]),
  coreOverload: sfx('critical', 0.65, [
    tone(0.2, [55, 880], { wave: 'sawtooth', attack: 0.5, hold: 2.6, decay: 0.15, glide: 3.2 }),
    tone(0.14, [82, 1320], { wave: 'pulse', attack: 0.8, hold: 2.3, decay: 0.15, glide: 3.2 }),
    fm(0.16, [110, 440], { ratio: 2.5, index: [1, 14], attack: 1, hold: 2.1, decay: 0.15 }),
    noise(0.4, [200, 8000], { attack: 3.1, decay: 0.15, q: 1.2 }),
    ...sequence(SURGE_PIPS, 0, (step) =>
      tone(0.14, 1480, { wave: 'square', at: surgePipTime(step), hold: 0.03, decay: 0.03 }),
    ),
    ...blast({ size: 1.8, seconds: 0.9, at: SURGE_SECONDS + 0.05 }),
    tone(0.22, [620, 24], { wave: 'sawtooth', at: 3.3, hold: 0.2, decay: 1.4, glide: 1.5 }),
    tone(0.14, [310, 18], { wave: 'reed', at: 3.3, hold: 0.2, decay: 1.4, glide: 1.5 }),
    noise(0.25, [3000, 60], { color: 'pink', filter: 'lowpass', at: 3.3, decay: 1.65 }),
  ]),
} satisfies Partial<Record<SfxId, SfxDefinition>>;
