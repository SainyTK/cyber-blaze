import { readLocalJson, writeLocalJson } from '../services/storage';
import { DEFAULT_VIDEO, DEFAULT_VOLUMES, playerNames, video, volumes } from '../store';
import type { VideoSettings, VolumeSettings } from '../types/app';

const SETTINGS_KEY = 'cyber-blaze-settings';

interface StoredSettings {
  volumes: VolumeSettings;
  video: VideoSettings;
  names: string[];
}

export function loadSettings(): void {
  const stored = readLocalJson<Partial<StoredSettings>>(SETTINGS_KEY);
  if (!stored) {
    return;
  }
  volumes.value = { ...DEFAULT_VOLUMES, ...stored.volumes };
  video.value = { ...DEFAULT_VIDEO, ...stored.video };
  if (Array.isArray(stored.names) && stored.names.length === 4) {
    playerNames.value = stored.names.map((name, index) =>
      typeof name === 'string' && name ? name : `PLAYER ${index + 1}`,
    );
  }
}

export function saveSettings(): void {
  const stored: StoredSettings = {
    volumes: volumes.value,
    video: video.value,
    names: playerNames.value,
  };
  writeLocalJson(SETTINGS_KEY, stored);
}
