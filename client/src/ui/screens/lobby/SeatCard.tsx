import { HEROES } from '@shared/constants';
import type { SeatState } from '@shared/types';
import { input } from '@/input';
import { actions, connection, localClientId } from '@/store';
import { Panel, PixelIcon, Portrait, ReadyStatus, ReadyToggle, SeatTag } from '../../components';
import { NEUTRAL_PLAYER_COLOR } from '../../constants/palette';
import { layoutMode, portraitPixels, roomyLayout } from '../../state';
import { classNames } from '../../utils/classNames';
import { isLocalSeat } from '../../utils/seats';
import { HeroInfo } from './HeroInfo';
import { HeroPicker } from './HeroPicker';
import { PlayerNameField } from './PlayerNameField';
import { SeatLink } from './SeatLink';
import './SeatCard.css';

interface SeatCardProps {
  seat: SeatState;
  canDropOut: boolean;
}

export function SeatCard({ seat, canDropOut }: SeatCardProps) {
  const local = isLocalSeat(seat, localClientId.value);
  const hero = seat.heroId ? HEROES[seat.heroId] : null;
  const portraitUnits = layoutMode.value === 'standard' ? 48 : 24;
  return (
    <Panel
      tone="player"
      class={classNames('seat-card', !local && 'seat-card-remote', seat.ready && 'seat-card-ready')}
      style={{ '--player-color': hero?.colorCss ?? NEUTRAL_PLAYER_COLOR }}
      data-nav-seat={local ? seat.localIndex : undefined}
    >
      <div class="seat-card-head">
        <SeatTag slot={seat.slot} />
        {local ? (
          <PlayerNameField localIndex={seat.localIndex} name={seat.name} />
        ) : (
          <span class="seat-card-name">{seat.name}</span>
        )}
        {connection.value.mode === 'online' ? <SeatLink connected={seat.connected} /> : null}
        {local && canDropOut ? (
          <button
            type="button"
            class="seat-card-drop"
            aria-label="DROP OUT"
            onClick={() => {
              actions.playUiSound('back');
              input.assign(seat.localIndex, null);
              actions.removeLocalPlayer(seat.localIndex);
            }}
          >
            <PixelIcon name="cross" />
          </button>
        ) : null}
      </div>
      <div class="seat-card-hero">
        <Portrait heroId={seat.heroId} pixels={portraitPixels(portraitUnits)} />
        <div class="seat-card-identity">
          {hero ? (
            <>
              <span class="seat-card-hero-name cb-display">{hero.name}</span>
              <span class="seat-card-role">{hero.title}</span>
              <span class="seat-card-role">{hero.weaponName}</span>
            </>
          ) : (
            <span class="seat-card-prompt">PICK A HERO</span>
          )}
        </div>
      </div>
      {roomyLayout.value ? <HeroInfo heroId={seat.heroId} /> : null}
      <div class="seat-card-controls">
        {local ? <HeroPicker seat={seat} /> : null}
        {local ? (
          <ReadyToggle
            label="READY"
            ready={seat.ready}
            disabled={seat.heroId === null}
            navDefault={seat.heroId !== null}
            onToggle={(ready) => {
              actions.setReady(seat.localIndex, ready);
            }}
          />
        ) : (
          <ReadyStatus label="READY" ready={seat.ready} />
        )}
      </div>
    </Panel>
  );
}
