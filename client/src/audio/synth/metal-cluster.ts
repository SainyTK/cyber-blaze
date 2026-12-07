import { shapeEnvelope } from './envelope';
import type { MetalLayer, VoiceScope } from './types';

const PARTIAL_ROLLOFF = 0.45;
const MAX_PARTIAL_FREQUENCY = 16000;

function partialWeight(index: number): number {
  return 1 / (1 + index * PARTIAL_ROLLOFF);
}

export function metalCluster(scope: VoiceScope, layer: MetalLayer): void {
  const { context } = scope;
  const start = scope.startTime + layer.at;
  const frequencies = layer.partials
    .map((ratio) => layer.freq * ratio * scope.pitch)
    .filter((frequency) => frequency <= MAX_PARTIAL_FREQUENCY);
  let weightSum = 0;
  for (let index = 0; index < frequencies.length; index += 1) {
    weightSum += partialWeight(index);
  }
  frequencies.forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    oscillator.type = layer.wave;
    oscillator.frequency.value = frequency;
    const level = context.createGain();
    const stopTime = shapeEnvelope(
      level.gain,
      {
        at: layer.at,
        attack: layer.attack,
        hold: layer.hold,
        decay: layer.decay / (1 + layer.damping * index),
        gain: (layer.gain * partialWeight(index)) / weightSum,
      },
      scope.startTime,
    );
    oscillator.connect(level);
    level.connect(scope.output);
    oscillator.start(start);
    oscillator.stop(stopTime);
    scope.track(oscillator, stopTime);
  });
}
