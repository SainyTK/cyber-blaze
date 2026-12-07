import { DUCK_GAIN, DUCK_TIME_CONSTANT } from '../constants';

const COMPRESSOR_THRESHOLD_DB = -16;
const COMPRESSOR_KNEE_DB = 8;
const COMPRESSOR_RATIO = 3.5;
const COMPRESSOR_ATTACK = 0.004;
const COMPRESSOR_RELEASE = 0.14;
const INPUT_GAIN = 0.55;
const OUTPUT_TRIM = 0.95;

export interface MasterBus {
  readonly input: AudioNode;
  setDucked(ducked: boolean, time: number): void;
  dispose(): void;
}

export function createMasterBus(context: BaseAudioContext, output: AudioNode): MasterBus {
  const input = context.createGain();
  const compressor = context.createDynamicsCompressor();
  const trim = context.createGain();
  const duck = context.createGain();

  compressor.threshold.value = COMPRESSOR_THRESHOLD_DB;
  compressor.knee.value = COMPRESSOR_KNEE_DB;
  compressor.ratio.value = COMPRESSOR_RATIO;
  compressor.attack.value = COMPRESSOR_ATTACK;
  compressor.release.value = COMPRESSOR_RELEASE;
  input.gain.value = INPUT_GAIN;
  trim.gain.value = OUTPUT_TRIM;

  input.connect(compressor);
  compressor.connect(trim);
  trim.connect(duck);
  duck.connect(output);

  return {
    input,
    setDucked(ducked, time) {
      duck.gain.cancelScheduledValues(time);
      duck.gain.setTargetAtTime(ducked ? DUCK_GAIN : 1, time, DUCK_TIME_CONSTANT);
    },
    dispose() {
      for (const node of [input, compressor, trim, duck]) {
        node.disconnect();
      }
    },
  };
}
