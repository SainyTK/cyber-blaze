import type { AirLayer, EventLayer, HumLayer, Pulse } from './types';

type LayerOptions<Layer, Fixed extends keyof Layer> = Partial<Omit<Layer, 'kind' | 'gain' | Fixed>>;

export function smooth(rate: number, depth: number): Pulse {
  return { rate, depth, shape: 'smooth' };
}

export function swell(rate: number, depth = 1): Pulse {
  return { rate, depth, shape: 'swell' };
}

export function air(
  gain: number,
  freq: number,
  options: LayerOptions<AirLayer, 'freq'> = {},
): AirLayer {
  return {
    kind: 'air',
    gain,
    freq,
    color: 'white',
    filter: 'bandpass',
    q: 1,
    drift: null,
    pulses: [],
    ...options,
  };
}

export function hum(
  gain: number,
  freq: number,
  options: LayerOptions<HumLayer, 'freq'> = {},
): HumLayer {
  return {
    kind: 'hum',
    gain,
    freq,
    wave: 'sine',
    beat: 0,
    cutoff: 400,
    pulses: [],
    ...options,
  };
}

export function events(
  gain: number,
  options: LayerOptions<EventLayer, never> & Pick<EventLayer, 'seed' | 'freq' | 'decay'>,
): EventLayer {
  return {
    kind: 'events',
    gain,
    seconds: 11,
    count: 8,
    partials: [1],
    glide: 1,
    strike: 0,
    burst: null,
    cutoff: 6000,
    pulses: [],
    ...options,
  };
}
