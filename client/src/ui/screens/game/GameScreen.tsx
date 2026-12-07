import { input, TouchControls } from '@/input';
import { hudHeroes, viewport } from '@/store';
import { layoutMode } from '../../state';
import { classNames } from '../../utils/classNames';
import { AnnouncementLayer } from './AnnouncementLayer';
import { BossBar } from './BossBar';
import { BuildDismiss } from './BuildDismiss';
import { BuildMenu } from './BuildMenu';
import { CoreStatus } from './CoreStatus';
import { PlayerPanel } from './PlayerPanel';
import './GameScreen.css';

const CORNERS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
const STACKED_CORNERS = ['top-left', 'top-right', 'under-left', 'under-right'];

export function GameScreen() {
  const heroes = [...hudHeroes.value].sort((first, second) => first.slot - second.slot);
  const portrait = layoutMode.value === 'portrait';
  const touch = viewport.value.touch;
  const stacked = touch || portrait;
  const corners = stacked ? STACKED_CORNERS : CORNERS;
  const touchPause = touch && input.touchActive.value;
  return (
    <div class={classNames('game-screen', touchPause && !portrait && 'game-screen-touch-pause')}>
      <div class="game-hud">
        {heroes.slice(0, corners.length).map((hero, index) => (
          <PlayerPanel
            key={hero.slot}
            hero={hero}
            corner={corners[index]}
            compact={portrait || (touch && index >= 2)}
          />
        ))}
        <CoreStatus showPause={!touchPause} />
        <BossBar />
        <AnnouncementLayer />
      </div>
      <BuildDismiss />
      {touch ? <TouchControls /> : null}
      <BuildMenu />
    </div>
  );
}
