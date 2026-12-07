import type { SfxId } from '../types';
import { BOSS_SFX } from './boss';
import { CORE_SFX } from './core';
import type { SfxDefinition } from './definition';
import { ENEMY_SFX } from './enemies';
import { HERO_ATTACK_SFX } from './hero-attacks';
import { HERO_BODY_SFX } from './hero-body';
import { HERO_SKILL_SFX } from './hero-skills';
import { MATCH_SFX } from './match';
import { PICKUP_SFX } from './pickups';
import { TURRET_SFX } from './turrets';
import { UI_SFX } from './ui';

export const SFX_REGISTRY: Readonly<Record<SfxId, SfxDefinition>> = {
  ...HERO_ATTACK_SFX,
  ...HERO_BODY_SFX,
  ...HERO_SKILL_SFX,
  ...TURRET_SFX,
  ...ENEMY_SFX,
  ...PICKUP_SFX,
  ...MATCH_SFX,
  ...BOSS_SFX,
  ...CORE_SFX,
  ...UI_SFX,
};
