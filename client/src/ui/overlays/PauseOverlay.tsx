import { actions } from '@/store';
import { MenuButton } from '../components';
import { closeOverlay, openOverlay } from '../state';
import { OverlayFrame } from './OverlayFrame';
import './PauseOverlay.css';

export function PauseOverlay() {
  return (
    <OverlayFrame class="pause-overlay" title="PAUSED" onBack={closeOverlay} footer={null}>
      <nav class="pause-menu">
        <MenuButton label="RESUME" tone="gold" navDefault sound="back" onPress={closeOverlay} />
        <MenuButton
          label="SETTINGS"
          onPress={() => {
            openOverlay('settings');
          }}
        />
        <MenuButton
          label="LEAVE"
          tone="danger"
          sound="back"
          onPress={() => {
            closeOverlay();
            actions.leaveRoom();
          }}
        />
      </nav>
    </OverlayFrame>
  );
}
