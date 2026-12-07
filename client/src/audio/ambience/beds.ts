import type { AmbienceId } from '../types';
import { air, events, hum, smooth, swell } from './layers';
import type { BedDefinition } from './types';

const HAMMER_PARTIALS: readonly number[] = [1, 2.31, 3.87, 5.2];

export const AMBIENCE_BEDS: Readonly<Record<AmbienceId, BedDefinition>> = {
  meridian: {
    level: 1,
    echo: null,
    layers: [
      air(0.225, 420, {
        color: 'pink',
        q: 0.6,
        drift: { rate: 0.07, cents: 700 },
        pulses: [smooth(0.11, 0.6)],
      }),
      air(0.02, 2600, { filter: 'highpass', q: 0.4, pulses: [smooth(0.19, 0.8)] }),
      air(0.71, 138, {
        color: 'brown',
        q: 18,
        drift: { rate: 0.045, cents: 500 },
        pulses: [swell(0.031)],
      }),
      air(0.6, 96, {
        color: 'brown',
        q: 22,
        drift: { rate: 0.06, cents: 380 },
        pulses: [swell(0.043)],
      }),
    ],
  },
  tern: {
    level: 1,
    echo: null,
    layers: [
      air(0.3, 900, { q: 1.8, drift: { rate: 0.09, cents: 900 }, pulses: [smooth(0.13, 0.7)] }),
      air(0.09, 300, { color: 'pink', filter: 'lowpass', q: 0.5, pulses: [smooth(0.05, 0.4)] }),
      air(0.3, 6200, { q: 14, pulses: [smooth(3.1, 0.9), swell(0.17, 0.85)] }),
      air(0.26, 7900, { q: 18, pulses: [smooth(4.3, 0.9), swell(0.11, 0.9)] }),
    ],
  },
  deepwell: {
    level: 1,
    echo: { seconds: [0.29, 0.41], feedback: 0.5, cutoff: 2200, send: 0.6 },
    layers: [
      hum(0.027, 55, { beat: 0.4, cutoff: 300 }),
      hum(0.043, 38, { wave: 'triangle', cutoff: 160, pulses: [swell(1.3, 0.9)] }),
      air(0.04, 240, { color: 'brown', filter: 'lowpass', q: 0.5, pulses: [smooth(0.08, 0.4)] }),
      events(0.11, { seed: 0x4d17, freq: [900, 2400], decay: [0.05, 0.12], count: 9, glide: 1.5 }),
    ],
  },
  skyhook: {
    level: 1,
    echo: null,
    layers: [
      air(0.2, 2600, { q: 2.5, drift: { rate: 0.12, cents: 800 }, pulses: [smooth(0.21, 0.7)] }),
      air(0.085, 5200, { q: 4, drift: { rate: 0.31, cents: 500 }, pulses: [smooth(0.37, 0.6)] }),
      hum(0.047, 110, { wave: 'sawtooth', beat: 0.7, cutoff: 500, pulses: [smooth(0.09, 0.5)] }),
      hum(0.021, 165, { beat: 1.1, cutoff: 600, pulses: [smooth(0.14, 0.6)] }),
    ],
  },
  verdigris: {
    level: 1,
    echo: null,
    layers: [
      air(0.36, 5400, { q: 9, pulses: [smooth(31, 1), swell(0.9, 0.9)] }),
      air(0.37, 4100, { q: 12, pulses: [smooth(19, 1), swell(0.37)] }),
      air(0.08, 7200, { q: 6, pulses: [smooth(47, 0.8), smooth(0.23, 0.5)] }),
      hum(0.042, 60, { wave: 'sawtooth', beat: 0.3, cutoff: 240, pulses: [smooth(0.07, 0.3)] }),
      air(0.047, 200, { color: 'pink', filter: 'lowpass', q: 0.5 }),
    ],
  },
  kiln: {
    level: 1,
    echo: { seconds: [0.33], feedback: 0.35, cutoff: 1200, send: 0.4 },
    layers: [
      air(0.135, 260, {
        color: 'brown',
        filter: 'lowpass',
        q: 0.7,
        pulses: [smooth(0.23, 0.35), smooth(2.7, 0.2)],
      }),
      air(0.13, 600, {
        color: 'pink',
        q: 0.8,
        drift: { rate: 0.15, cents: 600 },
        pulses: [smooth(0.4, 0.4)],
      }),
      hum(0.017, 48, { beat: 0.5, cutoff: 200 }),
      events(0.075, {
        seed: 0x91b3,
        seconds: 13,
        count: 3,
        freq: [300, 420],
        decay: [0.2, 0.3],
        partials: HAMMER_PARTIALS,
        strike: 0.5,
        burst: { hits: [3, 5], interval: 0.42 },
        cutoff: 1400,
      }),
    ],
  },
};
