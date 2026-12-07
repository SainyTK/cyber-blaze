import { HERO_IDS, HEROES, type HeroId } from '@shared/constants';
import { useState } from 'preact/hooks';
import { localClientId, room } from '@/store';
import { MenuButton, Panel } from '../../components';
import { NEUTRAL_PLAYER_COLOR } from '../../constants/palette';
import { activeSeat, focusKeys, ringsVisible } from '../../navigation';
import { layoutMode, roomyLayout } from '../../state';
import { localSeatsOf } from '../../utils/seats';
import { HeroInfo } from './HeroInfo';
import { StageSelector } from './StageSelector';
import './LobbySide.css';

type SideTab = 'hero' | 'stage';

const HERO_FOCUS_PREFIX = 'hero:';

function previewedHero(localIndex: number): HeroId | null {
  const focusKey = focusKeys.value[localIndex] ?? '';
  if (!ringsVisible.value || !focusKey.startsWith(HERO_FOCUS_PREFIX)) {
    return null;
  }
  const candidate = focusKey.slice(HERO_FOCUS_PREFIX.length);
  return HERO_IDS.find((heroId) => heroId === candidate) ?? null;
}

export function LobbySide() {
  const [tab, setTab] = useState<SideTab>('hero');
  const tabbed = layoutMode.value === 'short';
  const localSeats = localSeatsOf(room.value, localClientId.value);
  const seat = localSeats.find((entry) => entry.localIndex === activeSeat.value) ?? localSeats[0];
  const heroId = seat ? (previewedHero(seat.localIndex) ?? seat.heroId) : null;
  const hero = heroId ? HEROES[heroId] : null;
  const showHero = !roomyLayout.value && (!tabbed || tab === 'hero');
  const showStage = !tabbed || tab === 'stage';
  return (
    <div class="lobby-side">
      {tabbed ? (
        <div class="lobby-tabs">
          <MenuButton
            label="HERO"
            active={tab === 'hero'}
            onPress={() => {
              setTab('hero');
            }}
          />
          <MenuButton
            label="STAGE"
            active={tab === 'stage'}
            onPress={() => {
              setTab('stage');
            }}
          />
        </div>
      ) : null}
      {showHero ? (
        <Panel
          class="lobby-hero"
          tone="player"
          title={hero?.name ?? 'HERO'}
          style={{ '--player-color': hero?.colorCss ?? NEUTRAL_PLAYER_COLOR }}
        >
          <HeroInfo heroId={heroId} />
        </Panel>
      ) : null}
      {showStage ? (
        <Panel class="lobby-stage">
          <StageSelector />
        </Panel>
      ) : null}
    </div>
  );
}
