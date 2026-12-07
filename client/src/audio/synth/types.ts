export type NoiseColor = 'white' | 'pink' | 'brown';

export type CustomWave = 'pulse' | 'reed' | 'glass';

export type ToneWave = 'sine' | 'triangle' | 'square' | 'sawtooth' | CustomWave;

export type Sweep = readonly [number, number];

export interface Envelope {
  at: number;
  attack: number;
  hold: number;
  decay: number;
  gain: number;
}

export interface Vibrato {
  rate: number;
  cents: number;
}

export interface NoiseLayer extends Envelope {
  kind: 'noise';
  color: NoiseColor;
  filter: 'lowpass' | 'bandpass' | 'highpass';
  freq: Sweep;
  q: number;
}

export interface ToneLayer extends Envelope {
  kind: 'tone';
  wave: ToneWave;
  freq: Sweep;
  glide: number | null;
  vibrato: Vibrato | null;
}

export interface FmLayer extends Envelope {
  kind: 'fm';
  freq: Sweep;
  ratio: number;
  index: Sweep;
}

export interface MetalLayer extends Envelope {
  kind: 'metal';
  freq: number;
  partials: readonly number[];
  damping: number;
  wave: 'sine' | 'square';
}

export interface SubLayer extends Envelope {
  kind: 'sub';
  freq: Sweep;
  drop: number;
  drive: number;
}

export type SynthLayer = NoiseLayer | ToneLayer | FmLayer | MetalLayer | SubLayer;

export interface SoundBank {
  readonly noise: Readonly<Record<NoiseColor, AudioBuffer>>;
  readonly waves: Readonly<Record<CustomWave, PeriodicWave>>;
  readonly driveCurve: Float32Array<ArrayBuffer>;
}

export interface VoiceScope {
  readonly context: BaseAudioContext;
  readonly bank: SoundBank;
  readonly output: AudioNode;
  readonly startTime: number;
  readonly pitch: number;
  track(source: AudioScheduledSourceNode, stopTime: number): void;
}
