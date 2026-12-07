import type { Envelope, Sweep } from './types';

const MIN_ATTACK_SECONDS = 0.001;
const MIN_DECAY_SECONDS = 0.005;
const DECAY_FLOOR = 0.001;
const RELEASE_SECONDS = 0.004;
const MIN_FREQUENCY = 12;
const MAX_FREQUENCY = 19000;
const MIN_LEVEL = 0.00001;

export function envelopeSeconds(envelope: Envelope): number {
  const attack = Math.max(envelope.attack, MIN_ATTACK_SECONDS);
  const decay = Math.max(envelope.decay, MIN_DECAY_SECONDS);
  return envelope.at + attack + envelope.hold + decay + RELEASE_SECONDS;
}

export function shapeEnvelope(param: AudioParam, envelope: Envelope, voiceStart: number): number {
  const level = Math.max(envelope.gain, MIN_LEVEL);
  const start = voiceStart + envelope.at;
  const peakTime = start + Math.max(envelope.attack, MIN_ATTACK_SECONDS);
  const decayStart = peakTime + envelope.hold;
  const decayEnd = decayStart + Math.max(envelope.decay, MIN_DECAY_SECONDS);
  const stopTime = decayEnd + RELEASE_SECONDS;
  param.setValueAtTime(0, start);
  param.linearRampToValueAtTime(level, peakTime);
  param.setValueAtTime(level, decayStart);
  param.exponentialRampToValueAtTime(level * DECAY_FLOOR, decayEnd);
  param.linearRampToValueAtTime(0, stopTime);
  return stopTime;
}

export function boundFrequency(frequency: number): number {
  return Math.min(MAX_FREQUENCY, Math.max(MIN_FREQUENCY, frequency));
}

export function sweepFrequency(
  param: AudioParam,
  sweep: Sweep,
  scale: number,
  start: number,
  seconds: number,
): void {
  const from = boundFrequency(sweep[0] * scale);
  const to = boundFrequency(sweep[1] * scale);
  param.setValueAtTime(from, start);
  if (from !== to) {
    param.exponentialRampToValueAtTime(to, start + Math.max(seconds, MIN_DECAY_SECONDS));
  }
}
