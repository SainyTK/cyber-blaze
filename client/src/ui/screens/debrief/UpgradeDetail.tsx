import { type HeroId, UPGRADES, type UpgradeTrack } from '@shared/constants';
import { classNames } from '../../utils/classNames';
import { upgradeSkillName } from '../../utils/upgrades';
import './UpgradeDetail.css';

interface UpgradeDetailProps {
  track: UpgradeTrack;
  heroId: HeroId | null;
  class?: string;
}

export function UpgradeDetail({ track, heroId, class: className }: UpgradeDetailProps) {
  const skillName = upgradeSkillName(track, heroId);
  return (
    <span class={classNames('upgrade-detail', className)}>
      {skillName ? <span class="upgrade-detail-skill">{skillName}</span> : null}
      <span class="cb-body">{UPGRADES[track].description}</span>
    </span>
  );
}
