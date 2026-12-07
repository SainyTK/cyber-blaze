import type { BossId } from '../constants/bosses';
import type { EnemyKind } from '../constants/enemies';

export type StageId = 'meridian' | 'tern' | 'deepwell' | 'skyhook' | 'verdigris' | 'kiln';

export type LaneKind = 'ground' | 'air' | 'crawl';
export type LaneLink = 'walk' | 'hop' | 'drop' | 'fly' | 'crawl';

export interface LanePointDef {
  x: number;
  y: number;
  link?: LaneLink;
}

export interface LaneDef {
  kind: LaneKind;
  points: LanePointDef[];
}

export type SocketMount = 'floor' | 'ceiling' | 'wallLeft' | 'wallRight';

export interface SocketDef {
  x: number;
  y: number;
  mount: SocketMount;
  lane: number;
}

export interface SpawnGroupDef {
  kind: EnemyKind;
  count: number;
  lane: number;
  startSeconds: number;
  gapSeconds: number;
}

export interface WaveDef {
  groups: SpawnGroupDef[];
  boss?: BossId;
}

export interface PropDef {
  sprite: string;
  x: number;
  y: number;
  layer: 'back' | 'front';
  flip?: boolean;
}

export interface AmbientLightDef {
  x: number;
  y: number;
  radius: number;
  color: number;
  intensity: number;
  flicker: number;
}

export interface StagePalette {
  ambient: number;
  ambientIntensity: number;
  keyLight: number;
  keyLightIntensity: number;
  keyLightAngle: number;
  fogNear: number;
  fogFar: number;
  fogDensity: number;
  accent: number;
}

export interface StageDef {
  id: StageId;
  index: number;
  name: string;
  subtitle: string;
  briefing: string;
  rows: string[];
  lanes: LaneDef[];
  sockets: SocketDef[];
  core: { x: number; y: number };
  heroSpawns: { x: number; y: number }[];
  bossAnchor: { x: number; y: number; facing: 1 | -1 };
  midBossAnchor: { x: number; y: number; facing: 1 | -1 };
  waves: WaveDef[];
  props: PropDef[];
  lights: AmbientLightDef[];
  palette: StagePalette;
  parTimeSeconds: number;
  musicTrack: string;
}

export const TILE = {
  empty: 0,
  solid: 1,
  oneWay: 2,
} as const;

export type TileKind = (typeof TILE)[keyof typeof TILE];

export const TILE_GLYPH: Record<string, TileKind> = {
  '.': TILE.empty,
  '#': TILE.solid,
  '=': TILE.oneWay,
};
