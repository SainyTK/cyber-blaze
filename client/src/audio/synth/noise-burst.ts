import { shapeEnvelope, sweepFrequency } from './envelope';
import type { NoiseLayer, VoiceScope } from './types';

export function noiseBurst(scope: VoiceScope, layer: NoiseLayer): void {
  const { context } = scope;
  const start = scope.startTime + layer.at;
  const buffer = scope.bank.noise[layer.color];
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = layer.filter;
  filter.Q.value = layer.q;
  const level = context.createGain();
  const stopTime = shapeEnvelope(level.gain, layer, scope.startTime);
  sweepFrequency(filter.frequency, layer.freq, scope.pitch, start, stopTime - start);
  source.connect(filter);
  filter.connect(level);
  level.connect(scope.output);
  source.start(start, Math.random() * buffer.duration);
  source.stop(stopTime);
  scope.track(source, stopTime);
}
