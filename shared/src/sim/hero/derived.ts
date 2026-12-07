import type { HeroDef } from '../../constants/heroes';
import { HERO_PHYSICS, HEROES, UPGRADE_EFFECT } from '../../constants/heroes';
import type { HeroLoadout } from '../../types/hero';

export interface HeroDerived {
  def: HeroDef;
  loadout: HeroLoadout;
  maxHp: number;
  runSpeed: number;
  meleeScale: number;
  shotScale: number;
  chargeLevel1Ticks: number;
  chargeLevel2Ticks: number;
  skillScale: [number, number];
  skillCooldownTicks: [number, number];
  buildDiscount: number;
}

export function deriveHero(loadout: HeroLoadout): HeroDerived {
  const def = HEROES[loadout.heroId];
  const ranks = loadout.ranks;
  const chargeFactor = 1 - ranks.buster * UPGRADE_EFFECT.busterChargePerRank;
  return {
    def,
    loadout,
    maxHp: Math.round(def.maxHp * (1 + ranks.vitality * UPGRADE_EFFECT.vitalityPerRank)),
    runSpeed: HERO_PHYSICS.runSpeed * def.runSpeedFactor,
    meleeScale: 1 + ranks.weapon * UPGRADE_EFFECT.weaponPerRank,
    shotScale: 1 + ranks.buster * UPGRADE_EFFECT.busterDamagePerRank,
    chargeLevel1Ticks: Math.round(HERO_PHYSICS.chargeLevel1Ticks * chargeFactor),
    chargeLevel2Ticks: Math.round(HERO_PHYSICS.chargeLevel2Ticks * chargeFactor),
    skillScale: [
      1 + ranks.skill1 * UPGRADE_EFFECT.skillDamagePerRank,
      1 + ranks.skill2 * UPGRADE_EFFECT.skillDamagePerRank,
    ],
    skillCooldownTicks: [
      Math.round(
        def.skills[0].cooldownTicks * (1 - ranks.skill1 * UPGRADE_EFFECT.skillCooldownPerRank),
      ),
      Math.round(
        def.skills[1].cooldownTicks * (1 - ranks.skill2 * UPGRADE_EFFECT.skillCooldownPerRank),
      ),
    ],
    buildDiscount: ranks.engineer * UPGRADE_EFFECT.engineerDiscountPerRank,
  };
}
