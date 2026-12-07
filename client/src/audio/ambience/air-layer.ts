import { applyPulses, createLfo } from './pulses';
import type { AirLayer, BedScope } from './types';

export function startAirLayer(scope: BedScope, layer: AirLayer): void {
  const { context } = scope;
  const buffer = scope.bank.noise[layer.color];
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = layer.filter;
  filter.frequency.value = layer.freq;
  filter.Q.value = layer.q;
  if (layer.drift !== null) {
    const span = context.createGain();
    span.gain.value = layer.drift.cents;
    createLfo(scope, layer.drift.rate).connect(span);
    span.connect(filter.detune);
  }
  const level = context.createGain();
  level.gain.value = layer.gain;
  source.connect(filter);
  applyPulses(scope, filter, layer.pulses).connect(level);
  level.connect(scope.output);
  source.start(0, scope.nextPhase() * buffer.duration);
  scope.track(source);
}
