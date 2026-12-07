import type { ChipElement } from '@shared/constants';
import type { ConnectionStatus } from '@/types/app';

export const GAME_TITLE = ['CYBER', 'BLAZE'] as const;

export const CHIP_EFFECT: Record<ChipElement, string> = {
  fire: 'Burns over time.',
  ice: 'Slows.',
  thunder: 'Chains to nearby enemies.',
};

export const HOW_TO_PLAY_RULES = [
  'Defend the Hearth Core.',
  'Collect crystals from destroyed machines.',
  'Build turrets on sockets.',
  'Stand on a beacon to revive a teammate.',
  'Stand by the core to recover health.',
  'Every boss has one elemental weakness.',
] as const;

export const CONNECTION_STATUS_LABEL: Record<ConnectionStatus, string> = {
  idle: '',
  connecting: 'CONNECTING',
  connected: 'CONNECTED',
  reconnecting: 'RECONNECTING',
  failed: 'CONNECTION FAILED',
};

export const SCORE_LABEL = {
  time: 'TIME',
  damage: 'DAMAGE TAKEN',
  core: 'CORE',
  kills: 'ENEMIES DESTROYED',
} as const;

export const SKILL_NUMERALS = ['I', 'II'] as const;
