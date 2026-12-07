import { createSeededRandom, type RandomSource } from '../utils';
import type { EventLayer } from './types';

const HIT_ATTACK_SECONDS = 0.002;
const GLIDE_SECONDS = 0.03;
const STRIKE_SECONDS = 0.004;
const DECAY_RATE = 6.9;
const SPREAD_JITTER = 0.7;
const TUNING_JITTER = 0.04;

interface Hit {
  startSeconds: number;
  freq: number;
  decay: number;
  strength: number;
}

function between(range: readonly [number, number], random: RandomSource): number {
  return range[0] + (range[1] - range[0]) * random();
}

function planHits(layer: EventLayer, random: RandomSource): Hit[] {
  const hits: Hit[] = [];
  for (let event = 0; event < layer.count; event += 1) {
    const eventStart = ((event + random() * SPREAD_JITTER) / layer.count) * layer.seconds;
    const freq = between(layer.freq, random);
    const repeats = layer.burst === null ? 1 : Math.round(between(layer.burst.hits, random));
    const interval = layer.burst === null ? 0 : layer.burst.interval;
    for (let repeat = 0; repeat < repeats; repeat += 1) {
      hits.push({
        startSeconds: eventStart + repeat * interval,
        freq: freq * (1 + (random() - 0.5) * TUNING_JITTER),
        decay: between(layer.decay, random),
        strength: 0.6 + 0.4 * random(),
      });
    }
  }
  return hits;
}

function addHit(
  samples: Float32Array,
  sampleRate: number,
  hit: Hit,
  layer: EventLayer,
  random: RandomSource,
): void {
  const start = Math.floor(hit.startSeconds * sampleRate);
  const length = Math.floor(hit.decay * sampleRate);
  const phases = layer.partials.map(() => 0);
  for (let index = 0; index < length; index += 1) {
    const seconds = index / sampleRate;
    const attack = Math.min(1, seconds / HIT_ATTACK_SECONDS);
    const envelope = attack * Math.exp((-DECAY_RATE * seconds) / hit.decay);
    const glide = 1 + (layer.glide - 1) * Math.min(1, seconds / GLIDE_SECONDS);
    let value = layer.strike * (random() * 2 - 1) * Math.exp(-seconds / STRIKE_SECONDS);
    for (let partial = 0; partial < phases.length; partial += 1) {
      phases[partial] += (2 * Math.PI * hit.freq * layer.partials[partial] * glide) / sampleRate;
      value += Math.sin(phases[partial]) / (partial + 1);
    }
    samples[(start + index) % samples.length] += value * envelope * hit.strength;
  }
}

const renderedLoops = new WeakMap<BaseAudioContext, Map<EventLayer, AudioBuffer>>();

export function eventLoopFor(context: BaseAudioContext, layer: EventLayer): AudioBuffer {
  const loops = renderedLoops.get(context) ?? new Map<EventLayer, AudioBuffer>();
  renderedLoops.set(context, loops);
  const loop = loops.get(layer) ?? renderEventLoop(context, layer);
  loops.set(layer, loop);
  return loop;
}

function renderEventLoop(context: BaseAudioContext, layer: EventLayer): AudioBuffer {
  const length = Math.floor(layer.seconds * context.sampleRate);
  const samples = new Float32Array(length);
  const random = createSeededRandom(layer.seed);
  for (const hit of planHits(layer, random)) {
    addHit(samples, context.sampleRate, hit, layer, random);
  }
  const buffer = context.createBuffer(1, length, context.sampleRate);
  buffer.copyToChannel(samples, 0);
  return buffer;
}
