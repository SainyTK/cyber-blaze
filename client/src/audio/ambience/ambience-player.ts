import { soundBankFor } from '../synth';
import type { AmbienceId } from '../types';
import { type Bed, startBed } from './bed';
import { AMBIENCE_BEDS } from './beds';

const CROSSFADE_SECONDS = 1.6;

export interface AmbiencePlayer {
  set(id: AmbienceId | null): void;
}

export function createAmbiencePlayer(context: BaseAudioContext, output: AudioNode): AmbiencePlayer {
  const bank = soundBankFor(context);
  let currentId: AmbienceId | null = null;
  let currentBed: Bed | null = null;

  return {
    set(id) {
      if (id === currentId) {
        return;
      }
      currentBed?.release(CROSSFADE_SECONDS);
      currentBed = null;
      currentId = id;
      const definition = id === null ? undefined : AMBIENCE_BEDS[id];
      if (definition === undefined) {
        return;
      }
      currentBed = startBed({
        context,
        bank,
        definition,
        output,
        fadeSeconds: CROSSFADE_SECONDS,
      });
    },
  };
}
