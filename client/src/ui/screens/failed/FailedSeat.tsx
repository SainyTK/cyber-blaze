import { HEROES } from '@shared/constants';
import type { SeatState } from '@shared/types';
import { actions, localClientId } from '@/store';
import { ReadyStatus, ReadyToggle, SeatTag } from '../../components';
import { NEUTRAL_PLAYER_COLOR } from '../../constants/palette';
import { isLocalSeat } from '../../utils/seats';

interface FailedSeatProps {
  seat: SeatState;
}

export function FailedSeat({ seat }: FailedSeatProps) {
  const local = isLocalSeat(seat, localClientId.value);
  return (
    <div
      class="failed-seat"
      style={{
        '--player-color': seat.heroId ? HEROES[seat.heroId].colorCss : NEUTRAL_PLAYER_COLOR,
      }}
      data-nav-seat={local ? seat.localIndex : undefined}
    >
      <SeatTag slot={seat.slot} />
      <span class="failed-seat-name">{seat.name}</span>
      {local ? (
        <ReadyToggle
          label="RETRY"
          ready={seat.ready}
          navDefault
          onToggle={(ready) => {
            actions.setReady(seat.localIndex, ready);
          }}
        />
      ) : (
        <ReadyStatus label="RETRY" ready={seat.ready} />
      )}
    </div>
  );
}
