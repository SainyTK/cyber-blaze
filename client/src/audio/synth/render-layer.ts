import { fmBlip } from './fm-blip';
import { metalCluster } from './metal-cluster';
import { noiseBurst } from './noise-burst';
import { pitchedTone } from './pitched-tone';
import { subThump } from './sub-thump';
import type { SynthLayer, VoiceScope } from './types';

export function renderLayer(scope: VoiceScope, layer: SynthLayer): void {
  switch (layer.kind) {
    case 'noise':
      noiseBurst(scope, layer);
      return;
    case 'tone':
      pitchedTone(scope, layer);
      return;
    case 'fm':
      fmBlip(scope, layer);
      return;
    case 'metal':
      metalCluster(scope, layer);
      return;
    case 'sub':
      subThump(scope, layer);
      return;
  }
}
