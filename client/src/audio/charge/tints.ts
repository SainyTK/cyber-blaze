import type { ChargeElement } from '../types';

export interface ChargeTint {
  body: number;
  harmonic: number;
  glass: number;
  rough: number;
  cutoff: number;
  flutterRate: number;
  flutterDepth: number;
  flutterWave: OscillatorType;
}

export const CHARGE_TINTS: Readonly<Record<ChargeElement, ChargeTint>> = {
  none: {
    body: 1,
    harmonic: 0.5,
    glass: 0,
    rough: 0,
    cutoff: 1400,
    flutterRate: 12,
    flutterDepth: 0,
    flutterWave: 'sine',
  },
  fire: {
    body: 1,
    harmonic: 0.6,
    glass: 0,
    rough: 0.9,
    cutoff: 950,
    flutterRate: 23,
    flutterDepth: 0.45,
    flutterWave: 'sawtooth',
  },
  ice: {
    body: 0.5,
    harmonic: 0.22,
    glass: 0.75,
    rough: 0,
    cutoff: 3400,
    flutterRate: 12,
    flutterDepth: 0,
    flutterWave: 'sine',
  },
  thunder: {
    body: 0.8,
    harmonic: 0.9,
    glass: 0,
    rough: 0.15,
    cutoff: 2100,
    flutterRate: 68,
    flutterDepth: 0.8,
    flutterWave: 'square',
  },
};
