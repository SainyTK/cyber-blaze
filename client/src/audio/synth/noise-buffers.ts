import { createSeededRandom, type RandomSource } from '../utils';
import type { NoiseColor } from './types';

const NOISE_SECONDS = 4;
const LOOP_BLEND_SECONDS = 0.25;
const NOISE_PEAK = 0.9;
const NOISE_SEEDS: Record<NoiseColor, number> = { white: 0x51a7e, pink: 0x9e3c1, brown: 0x2b74d };

type NoiseFill = (samples: Float32Array, random: RandomSource) => void;

const fillWhite: NoiseFill = (samples, random) => {
  for (let index = 0; index < samples.length; index += 1) {
    samples[index] = random() * 2 - 1;
  }
};

const fillPink: NoiseFill = (samples, random) => {
  const state = [0, 0, 0, 0, 0, 0, 0];
  for (let index = 0; index < samples.length; index += 1) {
    const white = random() * 2 - 1;
    state[0] = 0.99886 * state[0] + white * 0.0555179;
    state[1] = 0.99332 * state[1] + white * 0.0750759;
    state[2] = 0.969 * state[2] + white * 0.153852;
    state[3] = 0.8665 * state[3] + white * 0.3104856;
    state[4] = 0.55 * state[4] + white * 0.5329522;
    state[5] = -0.7616 * state[5] - white * 0.016898;
    const sum = state[0] + state[1] + state[2] + state[3] + state[4] + state[5] + state[6];
    samples[index] = sum + white * 0.5362;
    state[6] = white * 0.115926;
  }
};

const fillBrown: NoiseFill = (samples, random) => {
  let level = 0;
  for (let index = 0; index < samples.length; index += 1) {
    level = (level + (random() * 2 - 1) * 0.02) / 1.02;
    samples[index] = level;
  }
};

const NOISE_FILLS: Record<NoiseColor, NoiseFill> = {
  white: fillWhite,
  pink: fillPink,
  brown: fillBrown,
};

function blendLoopSeam(raw: Float32Array, loopLength: number): Float32Array<ArrayBuffer> {
  const looped = new Float32Array(loopLength);
  const blendLength = raw.length - loopLength;
  for (let index = 0; index < loopLength; index += 1) {
    looped[index] = raw[index];
  }
  for (let index = 0; index < blendLength; index += 1) {
    const mix = index / blendLength;
    looped[index] = raw[index] * Math.sqrt(mix) + raw[loopLength + index] * Math.sqrt(1 - mix);
  }
  return looped;
}

function normalize(samples: Float32Array): void {
  let sum = 0;
  for (let index = 0; index < samples.length; index += 1) {
    sum += samples[index];
  }
  const mean = sum / samples.length;
  let peak = 0;
  for (let index = 0; index < samples.length; index += 1) {
    samples[index] -= mean;
    peak = Math.max(peak, Math.abs(samples[index]));
  }
  if (peak === 0) {
    return;
  }
  const scale = NOISE_PEAK / peak;
  for (let index = 0; index < samples.length; index += 1) {
    samples[index] *= scale;
  }
}

export function createNoiseBuffer(context: BaseAudioContext, color: NoiseColor): AudioBuffer {
  const loopLength = Math.floor(context.sampleRate * NOISE_SECONDS);
  const blendLength = Math.floor(context.sampleRate * LOOP_BLEND_SECONDS);
  const raw = new Float32Array(loopLength + blendLength);
  NOISE_FILLS[color](raw, createSeededRandom(NOISE_SEEDS[color]));
  const looped = blendLoopSeam(raw, loopLength);
  normalize(looped);
  const buffer = context.createBuffer(1, loopLength, context.sampleRate);
  buffer.copyToChannel(looped, 0);
  return buffer;
}
