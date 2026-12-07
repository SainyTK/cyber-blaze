import { noise, type SynthLayer, sub } from '../synth';

export interface Blast {
  size: number;
  seconds: number;
  at?: number;
  gain?: number;
}

export function blast({ size, seconds, at = 0, gain = 1 }: Blast): SynthLayer[] {
  return [
    noise(0.7 * gain, [5200, 1400], { filter: 'highpass', at, attack: 0.001, decay: 0.05 }),
    noise(0.9 * gain, [2600 / size, 300 / size], {
      color: 'pink',
      filter: 'lowpass',
      at,
      decay: seconds,
    }),
    noise(0.6 * gain, [720 / size, 85], {
      color: 'brown',
      filter: 'lowpass',
      at,
      attack: 0.01,
      decay: seconds * 1.5,
    }),
    sub(0.7 * gain, [150 / Math.sqrt(size), 36], { at, decay: seconds * 0.9, drive: 0.5 }),
  ];
}
