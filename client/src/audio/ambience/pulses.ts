import type { BedScope, Pulse } from './types';

const SWELL_CURVE_SIZE = 257;
const SWELL_THRESHOLD = 0.15;

let swellCurve: Float32Array<ArrayBuffer> | null = null;

function swellCurveOnce(): Float32Array<ArrayBuffer> {
  if (swellCurve !== null) {
    return swellCurve;
  }
  const curve = new Float32Array(SWELL_CURVE_SIZE);
  for (let index = 0; index < SWELL_CURVE_SIZE; index += 1) {
    const input = (index / (SWELL_CURVE_SIZE - 1)) * 2 - 1;
    const ratio = Math.max(0, (input - SWELL_THRESHOLD) / (1 - SWELL_THRESHOLD));
    curve[index] = ratio * ratio * (3 - 2 * ratio);
  }
  swellCurve = curve;
  return curve;
}

export function createLfo(scope: BedScope, rate: number): OscillatorNode {
  const phase = scope.nextPhase() * Math.PI * 2;
  const real = new Float32Array([0, Math.sin(phase)]);
  const imag = new Float32Array([0, Math.cos(phase)]);
  const lfo = scope.context.createOscillator();
  lfo.setPeriodicWave(scope.context.createPeriodicWave(real, imag));
  lfo.frequency.value = rate;
  lfo.start();
  scope.track(lfo);
  return lfo;
}

export function applyPulses(
  scope: BedScope,
  input: AudioNode,
  pulses: readonly Pulse[],
): AudioNode {
  const { context } = scope;
  let tail = input;
  for (const pulse of pulses) {
    const stage = context.createGain();
    const depth = context.createGain();
    const lfo = createLfo(scope, pulse.rate);
    if (pulse.shape === 'swell') {
      const shaper = context.createWaveShaper();
      shaper.curve = swellCurveOnce();
      stage.gain.value = 1 - pulse.depth;
      depth.gain.value = pulse.depth;
      lfo.connect(shaper);
      shaper.connect(depth);
    } else {
      stage.gain.value = 1 - pulse.depth / 2;
      depth.gain.value = pulse.depth / 2;
      lfo.connect(depth);
    }
    depth.connect(stage.gain);
    tail.connect(stage);
    tail = stage;
  }
  return tail;
}
