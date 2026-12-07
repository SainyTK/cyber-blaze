import type { AtlasAnimation } from '@shared/types';

export type Rgb = [number, number, number];

export interface Raster {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

export interface Mask {
  width: number;
  height: number;
  data: Uint8Array;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Palette {
  size: number;
  rgb: Uint8Array;
  lab: Float32Array;
}

export interface IndexedImage {
  width: number;
  height: number;
  indices: Uint8Array;
}

export interface SampleWindow {
  originX: number;
  originY: number;
  pixelSize: number;
  width: number;
  height: number;
}

export interface EmissiveSettings {
  minBrightness: number;
  fullBrightness: number;
  minSaturation: number;
  fullSaturation: number;
  intenseMinSaturation: number;
  intenseFullSaturation: number;
  maxShare: number;
  hueSpan: number;
  whiteBrightness: number;
  whiteSaturation: number;
  strength: number;
  hues: [number, number][];
}

export type AnchorMode = 'feet' | 'center';

export type SetFamily = 'hero' | 'field' | 'boss' | 'stageProps';

export interface SpriteFrame {
  albedo: Raster;
  normal: Raster;
  anchorX: number;
  anchorY: number;
}

export interface SpriteSet {
  name: string;
  frames: SpriteFrame[];
  animations: Record<string, AtlasAnimation>;
}
