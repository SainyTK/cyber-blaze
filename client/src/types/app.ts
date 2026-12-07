import type {
  BossId,
  ChipElement,
  Element,
  HeroId,
  TurretKind,
  UpgradeTrack,
} from '@shared/constants';
import type { BuildDenyReason, MatchPhase, RoomState, StageId, TurretStatus } from '@shared/types';

export type Screen = 'boot' | 'title' | 'lobby' | 'game' | 'debrief' | 'failed' | 'ending';
export type Overlay = 'none' | 'settings' | 'pause' | 'howToPlay';
export type ConnectionMode = 'offline' | 'online';
export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'failed';

export interface ConnectionState {
  mode: ConnectionMode;
  status: ConnectionStatus;
  message: string;
  pingMs: number;
  shareUrl: string;
}

export interface BootState {
  progress: number;
  label: string;
  failed: boolean;
}

export interface HudHero {
  slot: number;
  local: boolean;
  localIndex: number;
  name: string;
  heroId: HeroId;
  chip: Element;
  hp: number;
  maxHp: number;
  energy: number;
  energyMax: number;
  skill1Fraction: number;
  skill2Fraction: number;
  skill1Affordable: boolean;
  skill2Affordable: boolean;
  down: boolean;
  reviveFraction: number;
  connected: boolean;
}

export interface HudMatch {
  stageId: StageId;
  stageName: string;
  phase: MatchPhase;
  wave: number;
  waveCount: number;
  nextWaveSeconds: number;
  crystals: number;
  coreHp: number;
  coreMaxHp: number;
  wipeSeconds: number;
  enemiesAlive: number;
}

export interface HudBoss {
  boss: BossId;
  name: string;
  epithet: string;
  hp: number;
  maxHp: number;
  phase: number;
  layerCount: number;
  desperation: boolean;
  weakness: ChipElement;
}

export type AnnouncementKind =
  | 'stageIntro'
  | 'wave'
  | 'warning'
  | 'bossName'
  | 'phase'
  | 'stageClear'
  | 'coreDown'
  | 'squadWipe';

export interface Announcement {
  id: number;
  kind: AnnouncementKind;
  title: string;
  subtitle: string;
  seconds: number;
}

export interface BuildOption {
  kind: TurretKind;
  name: string;
  role: string;
  cost: number;
  affordable: boolean;
}

export interface BuildMenuState {
  open: boolean;
  localIndex: number;
  slot: number;
  socket: number;
  screenX: number;
  screenY: number;
  inReach: boolean;
  highlighted: number;
  options: BuildOption[];
  turret: {
    kind: TurretKind;
    name: string;
    level: number;
    status: TurretStatus;
    upgradeCost: number;
    canUpgrade: boolean;
    upgradeAffordable: boolean;
    canSell: boolean;
    sellSeconds: number;
    refund: number;
  } | null;
}

export interface Toast {
  id: number;
  text: string;
  tone: 'info' | 'warn';
}

export interface VolumeSettings {
  master: number;
  music: number;
  sfx: number;
}

export interface VideoSettings {
  crt: number;
  bloom: number;
  shake: number;
  showDamageNumbers: boolean;
}

export interface ViewportState {
  cssWidth: number;
  cssHeight: number;
  pixelScale: number;
  portrait: boolean;
  touch: boolean;
  gameTop: number;
  gameHeight: number;
}

export interface AppActions {
  unlockAudio(): void;
  playUiSound(sound: 'move' | 'select' | 'back' | 'ready' | 'denied'): void;
  goToTitle(): void;
  startOffline(): void;
  createOnlineRoom(): void;
  joinOnlineRoom(code: string): void;
  leaveRoom(): void;
  addLocalPlayer(): void;
  removeLocalPlayer(localIndex: number): void;
  setPlayerName(localIndex: number, name: string): void;
  pickHero(localIndex: number, heroId: HeroId | null): void;
  setReady(localIndex: number, ready: boolean): void;
  setChip(localIndex: number, chip: ChipElement | 'none'): void;
  buyUpgrade(localIndex: number, track: UpgradeTrack): void;
  selectStage(stageIndex: number): void;
  openBuildMenu(localIndex: number, socket: number): void;
  closeBuildMenu(): void;
  buildTurret(kind: TurretKind): void;
  upgradeTurret(): void;
  sellTurret(): void;
  setOverlay(overlay: Overlay): void;
  setVolumes(volumes: VolumeSettings): void;
  setVideo(video: VideoSettings): void;
  copyShareLink(): void;
}

export type { BuildDenyReason, RoomState };
