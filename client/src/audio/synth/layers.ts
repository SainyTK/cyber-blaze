import { RING_PARTIALS } from './partials';
import type {
  FmLayer,
  MetalLayer,
  NoiseLayer,
  SubLayer,
  Sweep,
  SynthLayer,
  ToneLayer,
} from './types';

type LayerOptions<Layer extends SynthLayer, Fixed extends keyof Layer> = Partial<
  Omit<Layer, 'kind' | 'gain' | Fixed>
>;

function asSweep(freq: number | Sweep): Sweep {
  return typeof freq === 'number' ? [freq, freq] : freq;
}

export function noise(
  gain: number,
  freq: number | Sweep,
  options: LayerOptions<NoiseLayer, 'freq'> = {},
): NoiseLayer {
  return {
    kind: 'noise',
    gain,
    freq: asSweep(freq),
    at: 0,
    attack: 0.002,
    hold: 0,
    decay: 0.1,
    color: 'white',
    filter: 'bandpass',
    q: 1,
    ...options,
  };
}

export function tone(
  gain: number,
  freq: number | Sweep,
  options: LayerOptions<ToneLayer, 'freq'> = {},
): ToneLayer {
  return {
    kind: 'tone',
    gain,
    freq: asSweep(freq),
    at: 0,
    attack: 0.003,
    hold: 0,
    decay: 0.1,
    wave: 'sine',
    glide: null,
    vibrato: null,
    ...options,
  };
}

export function fm(
  gain: number,
  freq: number | Sweep,
  options: LayerOptions<FmLayer, 'freq'> = {},
): FmLayer {
  return {
    kind: 'fm',
    gain,
    freq: asSweep(freq),
    at: 0,
    attack: 0.002,
    hold: 0,
    decay: 0.1,
    ratio: 2,
    index: [4, 0],
    ...options,
  };
}

export function metal(
  gain: number,
  freq: number,
  options: LayerOptions<MetalLayer, 'freq'> = {},
): MetalLayer {
  return {
    kind: 'metal',
    gain,
    freq,
    at: 0,
    attack: 0.001,
    hold: 0,
    decay: 0.3,
    partials: RING_PARTIALS,
    damping: 0.5,
    wave: 'sine',
    ...options,
  };
}

export function sub(
  gain: number,
  freq: number | Sweep,
  options: LayerOptions<SubLayer, 'freq'> = {},
): SubLayer {
  return {
    kind: 'sub',
    gain,
    freq: asSweep(freq),
    at: 0,
    attack: 0.002,
    hold: 0,
    decay: 0.2,
    drop: 0.07,
    drive: 0,
    ...options,
  };
}

export function sequence(
  count: number,
  interval: number,
  make: (step: number, at: number) => SynthLayer | SynthLayer[],
): SynthLayer[] {
  const layers: SynthLayer[] = [];
  for (let step = 0; step < count; step += 1) {
    layers.push(...[make(step, step * interval)].flat());
  }
  return layers;
}
