import type { ToneTimbre } from '../types';
import { createPulseWave } from './pulseWave';

const TUNING_HZ = 440;
const TUNING_MIDI = 69;
const DETUNED_MIX = 0.6;
const FILTER_ATTACK = 0.003;
const FILTER_HOLD = 0.01;
const VIBRATO_FADE = 0.06;
const VIBRATO_RESET = 0.005;

export interface ToneVoice {
  play(midi: number, time: number, duration: number): void;
  dispose(): void;
}

function createOscillator(context: BaseAudioContext, timbre: ToneTimbre, cents: number) {
  const oscillator = context.createOscillator();
  if (timbre.wave === 'pulse') {
    oscillator.setPeriodicWave(createPulseWave(context, timbre.duty));
  } else {
    oscillator.type = timbre.wave === 'saw' ? 'sawtooth' : 'triangle';
  }
  oscillator.detune.value = cents;
  return oscillator;
}

export function createToneVoice(
  context: BaseAudioContext,
  destination: AudioNode,
  echoInput: AudioNode,
  timbre: ToneTimbre,
): ToneVoice {
  const detunes = timbre.detuneCents > 0 ? [-timbre.detuneCents, timbre.detuneCents] : [0];
  const oscillators = detunes.map((cents) => createOscillator(context, timbre, cents));
  const mix = context.createGain();
  const filter = context.createBiquadFilter();
  const amp = context.createGain();
  const panner = context.createStereoPanner();
  const echoSend = context.createGain();
  const vibrato = context.createOscillator();
  const vibratoDepth = context.createGain();
  const nodes: AudioNode[] = [mix, filter, amp, panner, echoSend, vibrato, vibratoDepth];

  mix.gain.value = oscillators.length > 1 ? DETUNED_MIX : 1;
  filter.type = timbre.cutoff > 0 ? 'lowpass' : 'allpass';
  filter.frequency.value = timbre.cutoff > 0 ? timbre.cutoff : 1000;
  filter.Q.value = timbre.resonance;
  amp.gain.value = 0;
  panner.pan.value = timbre.pan;
  echoSend.gain.value = timbre.echo;
  vibrato.frequency.value = timbre.vibratoHz;
  vibratoDepth.gain.value = 0;

  vibrato.connect(vibratoDepth);
  for (const oscillator of oscillators) {
    vibratoDepth.connect(oscillator.detune);
    oscillator.connect(mix);
    oscillator.start();
  }
  mix.connect(filter);
  filter.connect(amp);
  amp.connect(panner);
  panner.connect(destination);
  amp.connect(echoSend);
  echoSend.connect(echoInput);
  vibrato.start();

  return {
    play(midi, time, duration) {
      const frequency = TUNING_HZ * 2 ** ((midi - TUNING_MIDI) / 12);
      const releaseTime = time + duration * timbre.gate;
      const decayTime = time + timbre.attack * 4;
      for (const oscillator of oscillators) {
        oscillator.frequency.setValueAtTime(frequency, time);
      }
      amp.gain.setTargetAtTime(timbre.level, time, timbre.attack);
      if (timbre.sustain < 1 && decayTime < releaseTime) {
        amp.gain.setTargetAtTime(timbre.level * timbre.sustain, decayTime, timbre.decay);
      }
      amp.gain.setTargetAtTime(0, releaseTime, timbre.release);
      if (timbre.cutoffPeak > timbre.cutoff && timbre.cutoff > 0) {
        filter.frequency.setTargetAtTime(timbre.cutoffPeak, time, FILTER_ATTACK);
        filter.frequency.setTargetAtTime(timbre.cutoff, time + FILTER_HOLD, timbre.cutoffDecay);
      }
      if (timbre.vibratoCents > 0) {
        vibratoDepth.gain.setTargetAtTime(0, time, VIBRATO_RESET);
        if (duration > timbre.vibratoDelay + VIBRATO_FADE) {
          const vibratoTime = time + timbre.vibratoDelay;
          vibratoDepth.gain.setTargetAtTime(timbre.vibratoCents, vibratoTime, VIBRATO_FADE);
        }
      }
    },
    dispose() {
      for (const oscillator of [...oscillators, vibrato]) {
        oscillator.stop();
        oscillator.disconnect();
      }
      for (const node of nodes) {
        node.disconnect();
      }
    },
  };
}
