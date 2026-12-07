import { HEROES, type HeroId, type UpgradeTrack } from '@shared/constants';

const SKILL_TRACK_INDEX: Partial<Record<UpgradeTrack, number>> = { skill1: 0, skill2: 1 };

export function upgradeSkillName(track: UpgradeTrack, heroId: HeroId | null): string | null {
  const skillIndex = SKILL_TRACK_INDEX[track];
  if (skillIndex === undefined || !heroId) {
    return null;
  }
  return HEROES[heroId].skills[skillIndex].name;
}
