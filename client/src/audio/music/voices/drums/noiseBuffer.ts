const NOISE_SECONDS = 2;
const NOISE_SEED = 0x2f6e2b1;
const GENERATOR_MULTIPLIER = 1664525;
const GENERATOR_INCREMENT = 1013904223;
const HALF_RANGE = 2147483648;

export function createNoiseBuffer(context: BaseAudioContext): AudioBuffer {
  const length = Math.floor(context.sampleRate * NOISE_SECONDS);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const samples = buffer.getChannelData(0);
  let state = NOISE_SEED;
  for (let index = 0; index < length; index += 1) {
    state = (Math.imul(state, GENERATOR_MULTIPLIER) + GENERATOR_INCREMENT) >>> 0;
    samples[index] = state / HALF_RANGE - 1;
  }
  return buffer;
}
