export type ToneChannel = 'lead' | 'harmony' | 'bass';

export type ChannelName = ToneChannel | 'drums';

export type DrumId =
  | 'kick'
  | 'snare'
  | 'ghostSnare'
  | 'closedHat'
  | 'openHat'
  | 'tomHigh'
  | 'tomMid'
  | 'tomLow'
  | 'crash';

export type Waveform = 'pulse' | 'saw' | 'triangle';

export interface ToneTimbre {
  wave: Waveform;
  duty: number;
  level: number;
  pan: number;
  attack: number;
  decay: number;
  sustain: number;
  release: number;
  gate: number;
  detuneCents: number;
  vibratoCents: number;
  vibratoHz: number;
  vibratoDelay: number;
  cutoff: number;
  cutoffPeak: number;
  cutoffDecay: number;
  resonance: number;
  echo: number;
}

export interface SongSection {
  bars: number;
  lead?: string;
  harmony?: string;
  bass?: string;
  drums?: string;
}

export type PatternBook = Record<string, string>;

export interface SongData {
  tempo: number;
  stepsPerBeat: number;
  beatsPerBar: number;
  swing: number;
  level: number;
  drumLevel: number;
  loopSection: number | null;
  scale: string;
  chromatic: string;
  timbres: Record<ToneChannel, ToneTimbre>;
  patterns: Record<ChannelName, PatternBook>;
  order: SongSection[];
}

export interface ToneEvent {
  kind: 'tone';
  channel: ToneChannel;
  step: number;
  length: number;
  midi: number;
}

export interface DrumEvent {
  kind: 'drum';
  step: number;
  drum: DrumId;
  velocity: number;
}

export type SongEvent = ToneEvent | DrumEvent;

export interface CompiledSong {
  stepSeconds: number;
  stepsPerBar: number;
  totalSteps: number;
  loopStartStep: number | null;
  loopEventIndex: number;
  swing: number;
  events: SongEvent[];
}

export interface SongSinks {
  tone(channel: ToneChannel, midi: number, time: number, duration: number): void;
  drum(drum: DrumId, velocity: number, time: number): void;
}

export type Tick = (expectedGapSeconds: number) => void;

export type StartTicker = (tick: Tick) => () => void;
