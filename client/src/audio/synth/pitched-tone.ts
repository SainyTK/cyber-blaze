import { applyWave } from './apply-wave';
import { shapeEnvelope, sweepFrequency } from './envelope';
import type { ToneLayer, VoiceScope } from './types';

export function pitchedTone(scope: VoiceScope, layer: ToneLayer): void {
  const { context } = scope;
  const start = scope.startTime + layer.at;
  const oscillator = context.createOscillator();
  applyWave(oscillator, layer.wave, scope.bank);
  const level = context.createGain();
  const stopTime = shapeEnvelope(level.gain, layer, scope.startTime);
  const glide = layer.glide ?? stopTime - start;
  sweepFrequency(oscillator.frequency, layer.freq, scope.pitch, start, glide);
  oscillator.connect(level);
  level.connect(scope.output);
  oscillator.start(start);
  oscillator.stop(stopTime);
  scope.track(oscillator, stopTime);
  if (layer.vibrato === null) {
    return;
  }
  const wobble = context.createOscillator();
  wobble.frequency.value = layer.vibrato.rate;
  const depth = context.createGain();
  depth.gain.value = layer.vibrato.cents;
  wobble.connect(depth);
  depth.connect(oscillator.detune);
  wobble.start(start);
  wobble.stop(stopTime);
  scope.track(wobble, stopTime);
}
