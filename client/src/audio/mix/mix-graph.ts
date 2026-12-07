import type { AudioVolumes } from '../types';
import { clamp } from '../utils';
import { CEILING_INPUT_RANGE, createCeilingCurve } from './ceiling-curve';
import { createGlueStage } from './glue-stage';

const VOLUME_SMOOTHING_SECONDS = 0.02;

export interface MixGraph {
  readonly sfxInput: AudioNode;
  readonly ambienceInput: AudioNode;
  readonly musicInput: AudioNode;
  setVolumes(volumes: AudioVolumes): void;
}

export function createMixGraph(context: BaseAudioContext, volumes: AudioVolumes): MixGraph {
  const sfxInput = context.createGain();
  const ambienceInput = context.createGain();
  const musicInput = context.createGain();
  const sfxVolume = context.createGain();
  const ceilingDrive = context.createGain();
  const ceiling = context.createWaveShaper();
  const masterVolume = context.createGain();
  masterVolume.gain.value = clamp(volumes.master, 0, 1);
  musicInput.gain.value = clamp(volumes.music, 0, 1);
  sfxVolume.gain.value = clamp(volumes.sfx, 0, 1);
  ceilingDrive.gain.value = 1 / CEILING_INPUT_RANGE;
  ceiling.curve = createCeilingCurve();
  createGlueStage(context, sfxInput, sfxVolume);
  ambienceInput.connect(sfxVolume);
  sfxVolume.connect(ceilingDrive);
  musicInput.connect(ceilingDrive);
  ceilingDrive.connect(ceiling);
  ceiling.connect(masterVolume);
  masterVolume.connect(context.destination);

  const smooth = (param: AudioParam, value: number): void => {
    param.setTargetAtTime(clamp(value, 0, 1), context.currentTime, VOLUME_SMOOTHING_SECONDS);
  };

  return {
    sfxInput,
    ambienceInput,
    musicInput,
    setVolumes(next) {
      smooth(masterVolume.gain, next.master);
      smooth(musicInput.gain, next.music);
      smooth(sfxVolume.gain, next.sfx);
    },
  };
}
