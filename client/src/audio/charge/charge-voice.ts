import { applyWave, type SoundBank, type ToneWave } from '../synth';
import type { ChargeElement } from '../types';
import { chargeTargets } from './charge-targets';
import { CHARGE_TINTS } from './tints';

const BASE_FREQUENCY = 196;
const CENTS_PER_LEVEL = 1000;
const GLIDE_SECONDS = 0.03;
const RELEASE_SECONDS = 0.035;
const IDLE_DISCONNECT_MS = 400;
const SHIMMER_PULSE_RATE = 9;
const HARMONIC_RATIO = 2.005;
const GLASS_RATIOS: readonly number[] = [2.76, 5.4];
const SHIMMER_RATIOS: readonly number[] = [6, 9.02];
const ROUGH_RATIO = 3;
const FILTER_Q = 2.5;
const ROUGH_Q = 1.2;

export interface ChargeVoice {
  update(progress: number, element: ChargeElement): void;
  release(): void;
}

export function createChargeVoice(
  context: BaseAudioContext,
  bank: SoundBank,
  output: AudioNode,
  detuneCents: number,
): ChargeVoice {
  const gainOf = (value: number): GainNode => {
    const node = context.createGain();
    node.gain.value = value;
    return node;
  };
  const progressSource = context.createConstantSource();
  const pitchSpan = gainOf(CENTS_PER_LEVEL);
  const bodyGain = gainOf(0);
  const harmonicGain = gainOf(0);
  const glassGain = gainOf(0);
  const roughGain = gainOf(0);
  const shimmerGain = gainOf(0);
  const flutterDepth = gainOf(0);
  const flutterStage = gainOf(1);
  const pulseDepth = gainOf(0);
  const pulseStage = gainOf(1);
  const out = gainOf(0);
  const filter = context.createBiquadFilter();
  const roughFilter = context.createBiquadFilter();
  const roughNoise = context.createBufferSource();
  const flutter = context.createOscillator();
  const pulse = context.createOscillator();
  const targets = new Map<AudioParam, number>();
  let sounding = false;
  let connected = false;
  let idleTimer: ReturnType<typeof setTimeout> | undefined;

  const glide = (param: AudioParam, value: number, seconds = GLIDE_SECONDS): void => {
    if (targets.get(param) === value) {
      return;
    }
    targets.set(param, value);
    param.setTargetAtTime(value, context.currentTime, seconds);
  };

  const snap = (param: AudioParam, value: number): void => {
    targets.set(param, value);
    param.cancelScheduledValues(context.currentTime);
    param.setValueAtTime(value, context.currentTime);
  };

  const tuned = (ratio: number, wave: ToneWave, destination: AudioNode): void => {
    const oscillator = context.createOscillator();
    applyWave(oscillator, wave, bank);
    oscillator.frequency.value = BASE_FREQUENCY * ratio;
    oscillator.detune.value = detuneCents;
    pitchSpan.connect(oscillator.detune);
    oscillator.connect(destination);
    oscillator.start();
  };

  progressSource.offset.value = 0;
  filter.type = 'lowpass';
  filter.Q.value = FILTER_Q;
  roughFilter.type = 'bandpass';
  roughFilter.frequency.value = BASE_FREQUENCY * ROUGH_RATIO;
  roughFilter.Q.value = ROUGH_Q;
  roughNoise.buffer = bank.noise.pink;
  roughNoise.loop = true;
  pulse.frequency.value = SHIMMER_PULSE_RATE;

  progressSource.connect(pitchSpan);
  pitchSpan.connect(filter.detune);
  pitchSpan.connect(roughFilter.detune);
  tuned(1, 'reed', bodyGain);
  tuned(HARMONIC_RATIO, 'sawtooth', harmonicGain);
  for (const ratio of GLASS_RATIOS) {
    tuned(ratio, 'sine', glassGain);
  }
  for (const ratio of SHIMMER_RATIOS) {
    tuned(ratio, 'sine', shimmerGain);
  }
  roughNoise.connect(roughFilter);
  roughFilter.connect(roughGain);
  bodyGain.connect(filter);
  harmonicGain.connect(filter);
  glassGain.connect(filter);
  filter.connect(flutterStage);
  roughGain.connect(flutterStage);
  flutter.connect(flutterDepth);
  flutterDepth.connect(flutterStage.gain);
  flutterStage.connect(pulseStage);
  shimmerGain.connect(pulseStage);
  pulse.connect(pulseDepth);
  pulseDepth.connect(pulseStage.gain);
  pulseStage.connect(out);
  progressSource.start();
  roughNoise.start();
  flutter.start();
  pulse.start();

  const wake = (): void => {
    clearTimeout(idleTimer);
    if (!connected) {
      out.connect(output);
      connected = true;
    }
    sounding = true;
  };

  return {
    update(progress, element) {
      const tint = CHARGE_TINTS[element] ?? CHARGE_TINTS.none;
      const next = chargeTargets(progress, tint);
      const shape = sounding ? glide : snap;
      if (!sounding) {
        wake();
      }
      if (flutter.type !== tint.flutterWave) {
        flutter.type = tint.flutterWave;
      }
      shape(progressSource.offset, progress);
      shape(flutter.frequency, tint.flutterRate);
      shape(bodyGain.gain, next.body);
      shape(harmonicGain.gain, next.harmonic);
      shape(glassGain.gain, next.glass);
      shape(roughGain.gain, next.rough);
      shape(shimmerGain.gain, next.shimmer);
      shape(filter.frequency, next.cutoff);
      shape(flutterDepth.gain, next.flutterDepth / 2);
      shape(flutterStage.gain, 1 - next.flutterDepth / 2);
      shape(pulseDepth.gain, next.pulseDepth / 2);
      shape(pulseStage.gain, 1 - next.pulseDepth / 2);
      glide(out.gain, next.level);
    },
    release() {
      if (!sounding) {
        return;
      }
      sounding = false;
      glide(out.gain, 0, RELEASE_SECONDS);
      idleTimer = setTimeout(() => {
        out.disconnect();
        connected = false;
      }, IDLE_DISCONNECT_MS);
    },
  };
}
