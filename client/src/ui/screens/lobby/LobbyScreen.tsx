import { actions, connection, localClientId, room } from '@/store';
import { AllReady, ConnectionNotice, MenuButton, ScreenFrame } from '../../components';
import { useLobbyJoin } from '../../hooks/useLobbyJoin';
import { useNavLayer } from '../../hooks/useNavLayer';
import { focusSeatCursorOn } from '../../navigation';
import { localSeatsOf } from '../../utils/seats';
import { EmptySeat } from './EmptySeat';
import { LobbySide } from './LobbySide';
import { RoomShare } from './RoomShare';
import { SeatCard } from './SeatCard';
import './LobbyScreen.css';

export function LobbyScreen() {
  useLobbyJoin();
  const currentRoom = room.value;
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
      const leaveButton = layer.current?.querySelector<HTMLElement>('[data-nav="leave"]');
      if (leaveButton) {
        actions.playUiSound('move');
        focusSeatCursorOn(cursor, leaveButton);
      }
    },
  });
  const online = connection.value.mode === 'online';
  const localCount = localSeatsOf(currentRoom, localClientId.value).length;
  return (
    <ScreenFrame
      class="lobby-screen"
      title="LOBBY"
      layer={layer}
      seats
      aside={online && currentRoom ? <RoomShare code={currentRoom.code} /> : null}
      footer={
        <>
          <MenuButton
            label="LEAVE"
            tone="danger"
            sound="back"
            navKey="leave"
            onPress={() => {
              actions.leaveRoom();
            }}
          />
          <ConnectionNotice />
          <AllReady />
        </>
      }
    >
      {currentRoom ? (
        <div class="lobby-body">
          <div class="lobby-seats">
            {currentRoom.seats.map((seat) =>
              seat.occupied ? (
                <SeatCard key={seat.slot} seat={seat} canDropOut={localCount > 1} />
              ) : (
                <EmptySeat key={seat.slot} slot={seat.slot} />
              ),
            )}
          </div>
          <LobbySide />
        </div>
      ) : null}
    </ScreenFrame>
  );
}
