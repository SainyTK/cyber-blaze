import { shapeEnvelope, sweepFrequency } from './envelope';
import type { SubLayer, VoiceScope } from './types';

const DRIVE_BOOST = 5;

export function subThump(scope: VoiceScope, layer: SubLayer): void {
  const { context } = scope;
  const start = scope.startTime + layer.at;
  const oscillator = context.createOscillator();
  oscillator.type = 'sine';
  sweepFrequency(oscillator.frequency, layer.freq, scope.pitch, start, layer.drop);
  const level = context.createGain();
  const stopTime = shapeEnvelope(level.gain, layer, scope.startTime);
  if (layer.drive > 0) {
    const push = context.createGain();
    push.gain.value = 1 + layer.drive * DRIVE_BOOST;
    const shaper = context.createWaveShaper();
    shaper.curve = scope.bank.driveCurve;
    oscillator.connect(push);
    push.connect(shaper);
    shaper.connect(level);
  } else {
    oscillator.connect(level);
  }
  level.connect(scope.output);
  oscillator.start(start);
  oscillator.stop(stopTime);
  scope.track(oscillator, stopTime);
}
