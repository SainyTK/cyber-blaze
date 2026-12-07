import { HEROES } from '@shared/constants';
import type { SeatState } from '@shared/types';
import { ElementIcon, ReadyStatus, SeatTag } from '../../components';
import { NEUTRAL_PLAYER_COLOR } from '../../constants/palette';
import './RemoteLoadout.css';

interface RemoteLoadoutProps {
  seat: SeatState;
}

export function RemoteLoadout({ seat }: RemoteLoadoutProps) {
  return (
    <div
      class="remote-loadout"
      style={{
        '--player-color': seat.heroId ? HEROES[seat.heroId].colorCss : NEUTRAL_PLAYER_COLOR,
      }}
    >
      <SeatTag slot={seat.slot} />
      <span class="remote-loadout-name">{seat.name}</span>
      <ElementIcon element={seat.chip} />
      <ReadyStatus label="READY" ready={seat.ready} />
    </div>
  );
}
