import { actions, connection } from '@/store';
import { Panel } from '../../components';
import './EmptySeat.css';

interface EmptySeatProps {
  slot: number;
}

export function EmptySeat({ slot }: EmptySeatProps) {
  const online = connection.value.mode === 'online';
  return (
    <Panel class="empty-seat">
      <span class="empty-seat-tag">P{slot + 1}</span>
      {online ? (
        <p class="empty-seat-text">WAITING FOR PLAYER</p>
      ) : (
        <button
          type="button"
          class="empty-seat-text empty-seat-join"
          data-nav="off"
          onClick={() => {
            actions.playUiSound('select');
            actions.addLocalPlayer();
          }}
        >
          PRESS A BUTTON TO JOIN
        </button>
      )}
    </Panel>
  );
}
