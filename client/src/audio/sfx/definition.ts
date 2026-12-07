import { envelopeSeconds, type SynthLayer } from '../synth';

export type SfxPriority = 'chatter' | 'world' | 'player' | 'critical';

export interface SfxDefinition {
  readonly priority: SfxPriority;
  readonly level: number;
  readonly layers: readonly SynthLayer[];
}

export const SFX_PRIORITY_RANK: Readonly<Record<SfxPriority, number>> = {
  chatter: 0,
  world: 1,
  player: 2,
  critical: 3,
};

export function sfx(priority: SfxPriority, level: number, layers: SynthLayer[]): SfxDefinition {
  return { priority, level, layers };
}

export function sfxSeconds(definition: SfxDefinition): number {
  let seconds = 0;
  for (const layer of definition.layers) {
    seconds = Math.max(seconds, envelopeSeconds(layer));
  }
  return seconds;
}
