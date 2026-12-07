import { clamp } from '../utils';
import type { ChargeTint } from './tints';

const VOICE_LEVEL = 0.045;
export const FULL_CHARGE_PROGRESS = 2;
const SHIMMER_LEVEL = 0.5;
const SHIMMER_PULSE_DEPTH = 0.6;

export interface ChargeTargets {
  level: number;
  body: number;
  harmonic: number;
  glass: number;
  rough: number;
  shimmer: number;
  cutoff: number;
  flutterDepth: number;
  pulseDepth: number;
}

function smoothStep(from: number, to: number, value: number): number {
  const ratio = clamp((value - from) / (to - from), 0, 1);
  return ratio * ratio * (3 - 2 * ratio);
}

export function chargeTargets(progress: number, tint: ChargeTint): ChargeTargets {
  const first = clamp(progress, 0, 1);
  const second = clamp(progress - 1, 0, 1);
  const full = progress >= FULL_CHARGE_PROGRESS;
  return {
    level: VOICE_LEVEL * (0.35 + 0.4 * first + 0.25 * second),
    body: tint.body,
    harmonic: tint.harmonic * smoothStep(0.85, 1.05, progress) * (1 + 0.5 * second),
    glass: tint.glass * (0.4 + 0.6 * first),
    rough: tint.rough * (0.5 + 0.25 * progress),
    shimmer: full ? SHIMMER_LEVEL : 0,
    cutoff: tint.cutoff * (1 + 0.8 * second),
    flutterDepth: tint.flutterDepth * (0.5 + 0.5 * first),
    pulseDepth: full ? SHIMMER_PULSE_DEPTH : 0,
  };
}
