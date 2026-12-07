import { actions } from '@/store';
import { PixelIcon } from '../../components';
import { openOverlay } from '../../state';
import './PauseButton.css';

export function PauseButton() {
  return (
    <button
      type="button"
      class="pause-button"
      aria-label="PAUSE"
      onClick={() => {
        actions.playUiSound('select');
        openOverlay('pause');
      }}
    >
      <PixelIcon name="pause" />
    </button>
  );
}
