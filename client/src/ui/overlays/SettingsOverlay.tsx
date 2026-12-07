import { BindingsEditor } from '@/input';
import { actions, video, volumes } from '@/store';
import { MenuButton, StepSlider, ToggleRow } from '../components';
import { closeOverlay } from '../state';
import { OverlayFrame } from './OverlayFrame';
import './SettingsOverlay.css';

export function SettingsOverlay() {
  const volume = volumes.value;
  const picture = video.value;
  return (
    <OverlayFrame
      class="settings-overlay"
      title="SETTINGS"
      onBack={closeOverlay}
      footer={<MenuButton label="BACK" sound="back" onPress={closeOverlay} />}
    >
      <div class="settings-grid">
        <section class="settings-section">
          <h2 class="settings-heading">AUDIO</h2>
          <StepSlider
            label="MASTER"
            value={volume.master}
            navDefault
            onChange={(master) => {
              actions.setVolumes({ ...volume, master });
            }}
          />
          <StepSlider
            label="MUSIC"
            value={volume.music}
            onChange={(music) => {
              actions.setVolumes({ ...volume, music });
            }}
          />
          <StepSlider
            label="SFX"
            value={volume.sfx}
            onChange={(sfx) => {
              actions.setVolumes({ ...volume, sfx });
            }}
          />
        </section>
        <section class="settings-section">
          <h2 class="settings-heading">VIDEO</h2>
          <StepSlider
            label="CRT"
            value={picture.crt}
            onChange={(crt) => {
              actions.setVideo({ ...picture, crt });
            }}
          />
          <StepSlider
            label="BLOOM"
            value={picture.bloom}
            onChange={(bloom) => {
              actions.setVideo({ ...picture, bloom });
            }}
          />
          <StepSlider
            label="SCREEN SHAKE"
            value={picture.shake}
            onChange={(shake) => {
              actions.setVideo({ ...picture, shake });
            }}
          />
          <ToggleRow
            label="DAMAGE NUMBERS"
            value={picture.showDamageNumbers}
            onChange={(showDamageNumbers) => {
              actions.setVideo({ ...picture, showDamageNumbers });
            }}
          />
        </section>
        <section class="settings-section settings-controls">
          <h2 class="settings-heading">CONTROLS</h2>
          <BindingsEditor />
        </section>
      </div>
    </OverlayFrame>
  );
}
