import { SFX_PRIORITY_RANK, type SfxDefinition, sfxSeconds } from '../sfx';
import { renderLayer, type SoundBank, type VoiceScope } from '../synth';
import type { SfxId, SfxOptions } from '../types';
import { clamp, finiteOr } from '../utils';

const MAX_GAIN = 4;
const MIN_PITCH = 0.25;
const MAX_PITCH = 4;
const BOOST_SMOOTHING_SECONDS = 0.004;
const STOP_TIME_CONSTANTS = 4;

export interface Voice {
  readonly id: SfxId;
  readonly rank: number;
  readonly startTime: number;
  readonly endTime: number;
  readonly ended: boolean;
  boost(factor: number): void;
  stop(fadeSeconds: number): void;
  release(): void;
}

export interface VoiceRequest {
  context: BaseAudioContext;
  bank: SoundBank;
  output: AudioNode;
  id: SfxId;
  definition: SfxDefinition;
  options: SfxOptions;
  onEnded: (voice: Voice) => void;
}

export function startVoice(request: VoiceRequest): Voice {
  const { context, definition, options } = request;
  const startTime = context.currentTime;
  const baseGain = definition.level * clamp(finiteOr(options.gain, 1), 0, MAX_GAIN);
  const level = context.createGain();
  level.gain.value = baseGain;
  const panner = context.createStereoPanner();
  panner.pan.value = clamp(finiteOr(options.pan, 0), -1, 1);
  level.connect(panner);
  panner.connect(request.output);
  const sources: AudioScheduledSourceNode[] = [];
  let lastSource: AudioScheduledSourceNode | null = null;
  let lastStopTime = 0;
  let endTime = startTime + sfxSeconds(definition);
  let ended = false;

  const scope: VoiceScope = {
    context,
    bank: request.bank,
    output: level,
    startTime,
    pitch: clamp(finiteOr(options.pitch, 1), MIN_PITCH, MAX_PITCH),
    track(source, stopTime) {
      sources.push(source);
      if (stopTime >= lastStopTime) {
        lastStopTime = stopTime;
        lastSource = source;
      }
    },
  };

  const voice: Voice = {
    id: request.id,
    rank: SFX_PRIORITY_RANK[definition.priority],
    startTime,
    get endTime() {
      return endTime;
    },
    get ended() {
      return ended;
    },
    boost(factor) {
      level.gain.setTargetAtTime(baseGain * factor, context.currentTime, BOOST_SMOOTHING_SECONDS);
    },
    stop(fadeSeconds) {
      const stopTime = context.currentTime + fadeSeconds;
      if (ended || stopTime >= endTime) {
        return;
      }
      endTime = stopTime;
      level.gain.cancelScheduledValues(context.currentTime);
      level.gain.setTargetAtTime(0, context.currentTime, fadeSeconds / STOP_TIME_CONSTANTS);
      for (const source of sources) {
        source.stop(stopTime);
      }
    },
    release() {
      if (ended) {
        return;
      }
      ended = true;
      for (const source of sources) {
        source.onended = null;
        source.disconnect();
      }
      sources.length = 0;
      level.disconnect();
      panner.disconnect();
      request.onEnded(voice);
    },
  };

  for (const layer of definition.layers) {
    renderLayer(scope, layer);
  }
  const finalSource = lastSource as AudioScheduledSourceNode | null;
  if (finalSource === null) {
    voice.release();
  } else {
    finalSource.onended = () => voice.release();
  }
  return voice;
}
