import { actions, localClientId, room } from '@/store';
import { AllReady, ConnectionNotice, MenuButton } from '../../components';
import { useNavLayer } from '../../hooks/useNavLayer';
import { localSeatsOf, occupiedSeatsOf } from '../../utils/seats';
import { FailedSeat } from './FailedSeat';
import './FailedScreen.css';

export function FailedScreen() {
  const layer = useNavLayer<HTMLDivElement>({
    onBack: (cursor) => {
      const seat = localSeatsOf(room.value, localClientId.value).find(
        (entry) => entry.localIndex === cursor,
      );
      if (seat?.ready) {
        actions.playUiSound('back');
        actions.setReady(seat.localIndex, false);
      }
    },
  });
  return (
    <div ref={layer} class="failed-screen" data-nav-layer="" data-nav-mode="seats">
      <h1 class="failed-title cb-display">CORE LOST</h1>
      <div class="failed-seats">
        {occupiedSeatsOf(room.value).map((seat) => (
          <FailedSeat key={seat.slot} seat={seat} />
        ))}
      </div>
      <div class="failed-footer">
        <MenuButton
          label="LEAVE"
          tone="danger"
          sound="back"
          onPress={() => {
            actions.leaveRoom();
          }}
        />
        <ConnectionNotice />
        <AllReady />
      </div>
    </div>
  );
}
