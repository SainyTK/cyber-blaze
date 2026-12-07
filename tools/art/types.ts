import type { HeroId } from '@shared/constants';
import type { StageId } from '@shared/types';

export interface EmissiveTuning {
  minBrightness?: number;
  fullBrightness?: number;
  minSaturation?: number;
  fullSaturation?: number;
  intenseMinSaturation?: number;
  intenseFullSaturation?: number;
  maxShare?: number;
  hueSpan?: number;
  whiteBrightness?: number;
  whiteSaturation?: number;
  strength?: number;
  hues?: [number, number][];
}

export interface SheetProcess {
  type: 'sheet';
  set: string;
  cols: number;
  rows: number;
  cells: (string | null)[];
  bodyHeight: number;
  scaleReference?: boolean;
  scaleAdjust?: number;
  cellAdjust?: number[];
  headroom?: number;
  anchor?: 'feet' | 'center';
  rightEdge?: Record<string, number>;
  fps?: Record<string, number>;
  loop?: Record<string, boolean>;
  paletteSize?: number;
  outline?: boolean;
  emissive?: EmissiveTuning;
  keyTolerance?: number;
}

export interface PropsProcess {
  type: 'props';
  set: string;
  cols: number;
  rows: number;
  names: (string | null)[];
  heights: number[];
  anchor?: 'feet' | 'center';
  paletteSize?: number;
  outline?: boolean;
  emissive?: EmissiveTuning;
  keyTolerance?: number;
}

export interface BackgroundProcess {
  type: 'background';
  stage: StageId;
  layer: 'sky' | 'far' | 'mid';
  width: number;
  height: number;
  paletteSize: number;
}

export interface MaterialProcess {
  type: 'material';
  stage: StageId;
  cols: number;
  rows: number;
  names: string[];
  tileSize: number;
  paletteSize: number;
}

export interface KeyArtProcess {
  type: 'keyart';
  name: string;
  width: number;
  height: number;
  paletteSize: number;
}

export interface PortraitProcess {
  type: 'portrait';
  hero: HeroId;
  size: number;
  paletteSize: number;
}

export interface ConceptProcess {
  type: 'concept';
}

export type ArtProcess =
  | SheetProcess
  | PropsProcess
  | BackgroundProcess
  | MaterialProcess
  | KeyArtProcess
  | PortraitProcess
  | ConceptProcess;

export interface ArtJob {
  id: string;
  prompt: string;
  refs?: string[];
  transparent?: boolean;
  process: ArtProcess;
}
