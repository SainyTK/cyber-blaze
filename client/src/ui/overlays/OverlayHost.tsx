import { overlay } from '@/store';
import { HowToPlayOverlay } from './HowToPlayOverlay';
import { PauseOverlay } from './PauseOverlay';
import { SettingsOverlay } from './SettingsOverlay';

export function OverlayHost() {
  switch (overlay.value) {
    case 'settings':
      return <SettingsOverlay />;
    case 'howToPlay':
      return <HowToPlayOverlay />;
    case 'pause':
      return <PauseOverlay />;
    default:
      return null;
  }
}
