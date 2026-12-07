import type { NoiseColor, SoundBank, Sweep, ToneWave } from '../synth';

export interface Pulse {
  rate: number;
  depth: number;
  shape: 'smooth' | 'swell';
}

export interface Drift {
  rate: number;
  cents: number;
}

export interface Burst {
  hits: Sweep;
  interval: number;
}

interface BedLayerBase {
  gain: number;
  pulses: readonly Pulse[];
}

export interface AirLayer extends BedLayerBase {
  kind: 'air';
  color: NoiseColor;
  filter: 'lowpass' | 'bandpass' | 'highpass';
  freq: number;
  q: number;
  drift: Drift | null;
}

export interface HumLayer extends BedLayerBase {
  kind: 'hum';
  wave: ToneWave;
  freq: number;
  beat: number;
  cutoff: number;
}

export interface EventLayer extends BedLayerBase {
  kind: 'events';
  seed: number;
  seconds: number;
  count: number;
  freq: Sweep;
  decay: Sweep;
  partials: readonly number[];
  glide: number;
  strike: number;
  burst: Burst | null;
  cutoff: number;
}

export type BedLayer = AirLayer | HumLayer | EventLayer;

export interface Echo {
  seconds: readonly number[];
  feedback: number;
  cutoff: number;
  send: number;
}

export interface BedDefinition {
  level: number;
  layers: readonly BedLayer[];
  echo: Echo | null;
}

export interface BedScope {
  readonly context: BaseAudioContext;
  readonly bank: SoundBank;
  readonly output: AudioNode;
  nextPhase(): number;
  track(source: AudioScheduledSourceNode): void;
}
