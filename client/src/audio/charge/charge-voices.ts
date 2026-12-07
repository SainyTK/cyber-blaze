import { soundBankFor } from '../synth';
import type { ChargeElement } from '../types';
import { clamp } from '../utils';
import { FULL_CHARGE_PROGRESS } from './charge-targets';
import { type ChargeVoice, createChargeVoice } from './charge-voice';

const SLOT_DETUNE_CENTS: readonly number[] = [0, 200, -300, 500];

export interface ChargeVoices {
  set(slot: number, progress: number, element: ChargeElement): void;
}

export function createChargeVoices(context: BaseAudioContext, output: AudioNode): ChargeVoices {
  const bank = soundBankFor(context);
  const voices: (ChargeVoice | undefined)[] = SLOT_DETUNE_CENTS.map(() => undefined);

  return {
    set(slot, progress, element) {
      if (!Number.isInteger(slot) || slot < 0 || slot >= voices.length) {
        return;
      }
      const level = clamp(progress, 0, FULL_CHARGE_PROGRESS);
      if (level <= 0) {
        voices[slot]?.release();
        return;
      }
      voices[slot] ??= createChargeVoice(context, bank, output, SLOT_DETUNE_CENTS[slot]);
      voices[slot].update(level, element);
    },
  };
}
