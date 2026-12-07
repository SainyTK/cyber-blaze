import { HEROES } from '@shared/constants';
import type { HudHero } from '@/types/app';
import { ElementIcon, PixelIcon, Portrait } from '../../components';
import { SKILL_NUMERALS } from '../../constants/text';
import { portraitPixels } from '../../state';
import { classNames } from '../../utils/classNames';
import { HudBar } from './HudBar';
import { SkillIcon } from './SkillIcon';
import './PlayerPanel.css';

const COMPACT_CROP_FRACTION = 2 / 3;

interface PlayerPanelProps {
  hero: HudHero;
  corner: string;
  compact: boolean;
}

export function PlayerPanel({ hero, corner, compact }: PlayerPanelProps) {
  const pixels = portraitPixels(24);
  return (
    <div
      class={classNames(
        'player-panel',
        `player-panel-${corner}`,
        compact && 'player-panel-compact',
        hero.down && 'player-panel-down',
        !hero.connected && 'player-panel-lost',
      )}
      style={{ '--player-color': HEROES[hero.heroId].colorCss }}
    >
      <div class="player-panel-face">
        <Portrait
          heroId={hero.heroId}
          pixels={pixels}
          crop={compact ? Math.round(pixels * COMPACT_CROP_FRACTION) : undefined}
        />
        {hero.connected ? null : <PixelIcon name="cross" class="player-panel-lost-mark" />}
      </div>
      <div class="player-panel-main">
        <div class="player-panel-top">
          <span class="player-panel-name">{hero.name}</span>
          {hero.down ? (
            <span class="player-panel-down-mark">DOWN</span>
          ) : (
            <ElementIcon element={hero.chip} />
          )}
        </div>
        {hero.down ? (
          <HudBar kind="revive" fraction={hero.reviveFraction} />
        ) : (
          <HudBar kind="health" fraction={hero.maxHp > 0 ? hero.hp / hero.maxHp : 0} />
        )}
        <div class="player-panel-bottom">
          <HudBar kind="energy" fraction={hero.energyMax > 0 ? hero.energy / hero.energyMax : 0} />
          <SkillIcon
            numeral={SKILL_NUMERALS[0]}
            fraction={hero.skill1Fraction}
            affordable={hero.skill1Affordable}
          />
          <SkillIcon
            numeral={SKILL_NUMERALS[1]}
            fraction={hero.skill2Fraction}
            affordable={hero.skill2Affordable}
          />
        </div>
      </div>
    </div>
  );
}
