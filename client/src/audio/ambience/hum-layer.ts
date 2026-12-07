import { applyWave } from '../synth';
import { applyPulses } from './pulses';
import type { BedScope, HumLayer } from './types';

export function startHumLayer(scope: BedScope, layer: HumLayer): void {
  const { context } = scope;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = layer.cutoff;
  const frequencies = layer.beat > 0 ? [layer.freq, layer.freq + layer.beat] : [layer.freq];
  for (const frequency of frequencies) {
    const oscillator = context.createOscillator();
    applyWave(oscillator, layer.wave, scope.bank);
    oscillator.frequency.value = frequency;
    oscillator.connect(filter);
    oscillator.start();
    scope.track(oscillator);
  }
  const level = context.createGain();
  level.gain.value = layer.gain / frequencies.length;
  applyPulses(scope, filter, layer.pulses).connect(level);
  level.connect(scope.output);
}
