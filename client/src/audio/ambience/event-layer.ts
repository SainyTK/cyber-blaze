import { eventLoopFor } from './event-loop';
import { applyPulses } from './pulses';
import type { BedScope, EventLayer } from './types';

export function startEventLayer(scope: BedScope, layer: EventLayer): void {
  const { context } = scope;
  const source = context.createBufferSource();
  source.buffer = eventLoopFor(context, layer);
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = layer.cutoff;
  const level = context.createGain();
  level.gain.value = layer.gain;
  source.connect(filter);
  applyPulses(scope, filter, layer.pulses).connect(level);
  level.connect(scope.output);
  source.start(0, scope.nextPhase() * layer.seconds);
  scope.track(source);
}
