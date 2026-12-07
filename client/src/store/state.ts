import { signal } from '@preact/signals';
import type { RoomState } from '@shared/types';
import type {
  Announcement,
  BootState,
  BuildMenuState,
  ConnectionState,
  HudBoss,
  HudHero,
  HudMatch,
  Overlay,
  Screen,
  Toast,
  VideoSettings,
  ViewportState,
  VolumeSettings,
} from '../types/app';

export const DEFAULT_VOLUMES: VolumeSettings = { master: 0.8, music: 0.6, sfx: 0.9 };
export const DEFAULT_VIDEO: VideoSettings = {
  crt: 0.6,
  bloom: 0.7,
  shake: 1,
  showDamageNumbers: true,
};

const closedBuildMenu: BuildMenuState = {
  open: false,
  localIndex: 0,
  slot: 0,
  socket: -1,
  screenX: 0,
  screenY: 0,
  inReach: false,
  highlighted: -1,
  options: [],
  turret: null,
};

export const screen = signal<Screen>('boot');
export const overlay = signal<Overlay>('none');
export const boot = signal<BootState>({ progress: 0, label: 'Starting', failed: false });
export const connection = signal<ConnectionState>({
  mode: 'offline',
  status: 'idle',
  message: '',
  pingMs: 0,
  shareUrl: '',
});
export const room = signal<RoomState | null>(null);
export const localClientId = signal<string>('');
export const localSlots = signal<number[]>([]);
export const playerNames = signal<string[]>(['PLAYER 1', 'PLAYER 2', 'PLAYER 3', 'PLAYER 4']);
export const hudHeroes = signal<HudHero[]>([]);
export const hudMatch = signal<HudMatch | null>(null);
export const hudBoss = signal<HudBoss | null>(null);
export const announcement = signal<Announcement | null>(null);
export const buildMenu = signal<BuildMenuState>(closedBuildMenu);
export const toasts = signal<Toast[]>([]);
export const volumes = signal<VolumeSettings>(DEFAULT_VOLUMES);
export const video = signal<VideoSettings>(DEFAULT_VIDEO);
export const audioUnlocked = signal<boolean>(false);
export const viewport = signal<ViewportState>({
  cssWidth: 0,
  cssHeight: 0,
  pixelScale: 1,
  portrait: false,
  touch: false,
  gameTop: 0,
  gameHeight: 0,
});

export function closeBuildMenuState(): void {
  if (buildMenu.value.open) {
    buildMenu.value = closedBuildMenu;
  }
}
