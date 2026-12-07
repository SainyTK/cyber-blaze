import { boundFrequency, shapeEnvelope, sweepFrequency } from './envelope';
import type { FmLayer, VoiceScope } from './types';

export function fmBlip(scope: VoiceScope, layer: FmLayer): void {
  const { context } = scope;
  const start = scope.startTime + layer.at;
  const carrier = context.createOscillator();
  const modulator = context.createOscillator();
  const deviation = context.createGain();
  const level = context.createGain();
  const stopTime = shapeEnvelope(level.gain, layer, scope.startTime);
  const seconds = stopTime - start;
  const modulatorScale = scope.pitch * layer.ratio;
  sweepFrequency(carrier.frequency, layer.freq, scope.pitch, start, seconds);
  sweepFrequency(modulator.frequency, layer.freq, modulatorScale, start, seconds);
  const startDeviation = layer.index[0] * boundFrequency(layer.freq[0] * modulatorScale);
  const endDeviation = layer.index[1] * boundFrequency(layer.freq[1] * modulatorScale);
  deviation.gain.setValueAtTime(startDeviation, start);
  deviation.gain.linearRampToValueAtTime(endDeviation, stopTime);
  modulator.connect(deviation);
  deviation.connect(carrier.frequency);
  carrier.connect(level);
  level.connect(scope.output);
  carrier.start(start);
  modulator.start(start);
  carrier.stop(stopTime);
  modulator.stop(stopTime);
  scope.track(carrier, stopTime);
  scope.track(modulator, stopTime);
}
