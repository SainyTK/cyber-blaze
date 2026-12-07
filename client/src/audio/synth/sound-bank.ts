import { createNoiseBuffer } from './noise-buffers';
import { createPeriodicWave } from './periodic-waves';
import type { SoundBank } from './types';

const DRIVE_CURVE_SIZE = 1024;
const DRIVE_CURVE_SLOPE = 2.5;

const banks = new WeakMap<BaseAudioContext, SoundBank>();

function createDriveCurve(): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(DRIVE_CURVE_SIZE);
  const scale = Math.tanh(DRIVE_CURVE_SLOPE);
  for (let index = 0; index < DRIVE_CURVE_SIZE; index += 1) {
    const input = (index / (DRIVE_CURVE_SIZE - 1)) * 2 - 1;
    curve[index] = Math.tanh(input * DRIVE_CURVE_SLOPE) / scale;
  }
  return curve;
}

export function soundBankFor(context: BaseAudioContext): SoundBank {
  const existing = banks.get(context);
  if (existing !== undefined) {
    return existing;
  }
  const bank: SoundBank = {
    noise: {
      white: createNoiseBuffer(context, 'white'),
      pink: createNoiseBuffer(context, 'pink'),
      brown: createNoiseBuffer(context, 'brown'),
    },
    waves: {
      pulse: createPeriodicWave(context, 'pulse'),
      reed: createPeriodicWave(context, 'reed'),
      glass: createPeriodicWave(context, 'glass'),
    },
    driveCurve: createDriveCurve(),
  };
  banks.set(context, bank);
  return bank;
}
