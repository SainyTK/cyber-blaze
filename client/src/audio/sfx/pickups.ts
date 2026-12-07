import { CHIME_PARTIALS, GLASS_PARTIALS, metal, tone } from '../synth';
import type { SfxId } from '../types';
import { type SfxDefinition, sfx } from './definition';

export const PICKUP_SFX = {
  crystalDrop: sfx('chatter', 1.1, [
    metal(0.25, 2120, { partials: GLASS_PARTIALS, decay: 0.16 }),
    metal(0.12, 2480, { partials: GLASS_PARTIALS, at: 0.09, decay: 0.12 }),
    tone(0.08, [2650, 1900], { decay: 0.09 }),
  ]),
  crystalPickup: sfx('player', 1, [
    tone(0.26, 1568, { attack: 0.002, decay: 0.14 }),
    tone(0.16, 2352, { wave: 'triangle', at: 0.028, decay: 0.15 }),
    metal(0.12, 3136, { partials: CHIME_PARTIALS, decay: 0.1 }),
  ]),
} satisfies Partial<Record<SfxId, SfxDefinition>>;
