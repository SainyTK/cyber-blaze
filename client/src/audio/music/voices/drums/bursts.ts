const DECAY_LENGTHS = 7;
const OFFSET_SPREAD = 0.37;

export interface BurstShape {
  peak: number;
  hold: number;
  decay: number;
}

export interface SweepShape extends BurstShape {
  wave: OscillatorType;
  startHz: number;
  endHz: number;
  sweep: number;
}

function createEnvelope(
  context: BaseAudioContext,
  source: AudioScheduledSourceNode,
  destination: AudioNode,
  time: number,
  shape: BurstShape,
  velocity: number,
): GainNode {
  const envelope = context.createGain();
  envelope.gain.setValueAtTime(shape.peak * velocity, time);
  envelope.gain.setTargetAtTime(0, time + shape.hold, shape.decay);
  source.connect(envelope);
  envelope.connect(destination);
  source.onended = () => {
    source.disconnect();
    envelope.disconnect();
  };
  return envelope;
}

export function playNoiseBurst(
  context: BaseAudioContext,
  noise: AudioBuffer,
  destination: AudioNode,
  time: number,
  shape: BurstShape,
  velocity: number,
): GainNode {
  const source = context.createBufferSource();
  const length = shape.hold + shape.decay * DECAY_LENGTHS;
  source.buffer = noise;
  source.loop = true;
  const envelope = createEnvelope(context, source, destination, time, shape, velocity);
  source.start(time, (time * OFFSET_SPREAD) % noise.duration, length);
  return envelope;
}

export function playToneSweep(
  context: BaseAudioContext,
  destination: AudioNode,
  time: number,
  shape: SweepShape,
  velocity: number,
): void {
  const oscillator = context.createOscillator();
  oscillator.type = shape.wave;
  oscillator.frequency.setValueAtTime(shape.startHz, time);
  oscillator.frequency.setTargetAtTime(shape.endHz, time, shape.sweep);
  createEnvelope(context, oscillator, destination, time, shape, velocity);
  oscillator.start(time);
  oscillator.stop(time + shape.hold + shape.decay * DECAY_LENGTHS);
}
