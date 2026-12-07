import { actions, localClientId, room } from '@/store';
import { AllReady, ConnectionNotice, MenuButton, ScreenFrame } from '../../components';
import { useNavLayer } from '../../hooks/useNavLayer';
import { layoutMode } from '../../state';
import { isLocalSeat, localSeatsOf, occupiedSeatsOf } from '../../utils/seats';
import { LoadoutCard } from './LoadoutCard';
import { NextStagePanel } from './NextStagePanel';
import { RemoteLoadout } from './RemoteLoadout';
import './LoadoutStep.css';

const WIDE_SEAT_LIMIT = 2;
const SMALL_SCREEN_COLUMNS = { short: 2, portrait: 1 };

interface LoadoutStepProps {
  onShowRank: (() => void) | null;
}

export function LoadoutStep({ onShowRank }: LoadoutStepProps) {
  const layer = useNavLayer<HTMLDivElement>({
    onBack: (cursor) => {
      const seat = localSeatsOf(room.value, localClientId.value).find(
        (entry) => entry.localIndex === cursor,
      );
      if (seat?.ready) {
        actions.playUiSound('back');
        actions.setReady(seat.localIndex, false);
        return;
      }
      if (onShowRank) {
        actions.playUiSound('back');
        onShowRank();
      }
    },
  });
  const seats = occupiedSeatsOf(room.value);
  const localSeats = seats.filter((seat) => isLocalSeat(seat, localClientId.value));
  const remoteSeats = seats.filter((seat) => !isLocalSeat(seat, localClientId.value));
  const mode = layoutMode.value;
  const columns =
    mode === 'standard'
      ? localSeats.length
      : Math.min(SMALL_SCREEN_COLUMNS[mode], localSeats.length);
  const crowded = localSeats.length > (mode === 'short' ? 1 : WIDE_SEAT_LIMIT);
  const wideCards = columns <= WIDE_SEAT_LIMIT;
  return (
    <ScreenFrame
      class="loadout-step"
      title="LOADOUT"
      layer={layer}
      seats
      footer={
        <>
          <MenuButton
            label="LEAVE"
            tone="danger"
            sound="back"
            onPress={() => {
              actions.leaveRoom();
            }}
          />
          {onShowRank ? <MenuButton label="DEBRIEF" sound="back" onPress={onShowRank} /> : null}
          <ConnectionNotice />
          <AllReady />
        </>
      }
    >
      <div class="loadout-body" data-crowded={crowded ? 'yes' : 'no'}>
        <div class="loadout-side">
          <NextStagePanel compact={crowded} />
          {remoteSeats.length > 0 ? (
            <div class="loadout-remotes">
              {remoteSeats.map((seat) => (
                <RemoteLoadout key={seat.slot} seat={seat} />
              ))}
            </div>
          ) : null}
        </div>
        <div class="loadout-seats" style={{ '--seat-count': Math.max(1, columns) }}>
          {localSeats.map((seat) => (
            <LoadoutCard key={seat.slot} seat={seat} wide={wideCards} />
          ))}
        </div>
      </div>
    </ScreenFrame>
  );
}
