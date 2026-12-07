import type { CustomWave } from './types';

const HARMONIC_COUNT = 32;
const PULSE_DUTY = 0.22;
const GLASS_HARMONICS: Readonly<Record<number, number>> = {
  1: 1,
  3: 0.32,
  7: 0.22,
  11: 0.12,
  17: 0.06,
};

type HarmonicLevel = (harmonic: number) => number;

const HARMONIC_LEVELS: Record<CustomWave, HarmonicLevel> = {
  pulse: (harmonic) => (2 / (harmonic * Math.PI)) * Math.sin(harmonic * Math.PI * PULSE_DUTY),
  reed: (harmonic) => (harmonic % 2 === 1 ? 1 : 0.28) / harmonic ** 1.35,
  glass: (harmonic) => GLASS_HARMONICS[harmonic] ?? 0,
};

export function createPeriodicWave(context: BaseAudioContext, wave: CustomWave): PeriodicWave {
  const real = new Float32Array(HARMONIC_COUNT + 1);
  const imag = new Float32Array(HARMONIC_COUNT + 1);
  for (let harmonic = 1; harmonic <= HARMONIC_COUNT; harmonic += 1) {
    imag[harmonic] = HARMONIC_LEVELS[wave](harmonic);
  }
  return context.createPeriodicWave(real, imag);
}
