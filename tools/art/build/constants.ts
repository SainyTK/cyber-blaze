import type { StageId } from '@shared/types';
import type { EmissiveSettings, SetFamily } from './types';

export const TRANSPARENT_INDEX = 255;

export const KEYING = {
  borderRing: 3,
  backdropDistance: 0.09,
  spillShare: 0.5,
  hueSlack: 0.3,
  minBackdropChroma: 60,
  flatBorderShare: 0.85,
  alphaThreshold: 128,
  realAlphaShare: 0.02,
  erode: 1,
  fringeDepth: 2,
  despillDepth: 6,
  despill: 1,
  matte: [255, 0, 255],
} as const;

export const CELLS = {
  speckAreaShare: 0.0004,
  joinedShare: 0.35,
  bodyAreaShare: 0.05,
} as const;

export const PALETTE = {
  weightExponent: 0.6,
  minBinCount: 3,
  iterations: 24,
  minSeparation: 0.08,
  spreadIterations: 4,
  accentSlots: 3,
  minAccentShare: 0.0005,
  minUsage: 0.0003,
} as const;

export const DEFAULT_SHEET_PALETTE_SIZE: Record<SetFamily, number> = {
  hero: 20,
  field: 14,
  boss: 24,
  stageProps: 16,
};

export const DEFAULT_PROPS_PALETTE_SIZE = 16;

export const DOWNSCALE = {
  alphaCoverage: 0.5,
  lineCoverage: 0.25,
  minShare: 0.15,
  cohesion: 0.3,
  cohesionPasses: 3,
  darkBand: 0.1,
  darkWeight: 0.7,
  accentWeight: 1.3,
} as const;

export const CLEANUP = {
  orphanArea: 2,
  blendDistance: 0.12,
} as const;

export const OUTLINE = {
  strength: 0.62,
  darkMargin: 0.07,
  shadeMargin: 0.15,
  emissiveExempt: 0.5,
} as const;

export const ANCHOR = {
  feetBand: 0.2,
  corePower: 2,
  feetSlack: 1,
} as const;

export const NORMAL = {
  bevelRadius: 5,
  detailHeight: 1.4,
  blurPasses: 1,
  strength: 1,
  materialStrength: 2.2,
  maxSlope: 2.5,
} as const;

export const EMISSIVE: EmissiveSettings = {
  minBrightness: 0.7,
  fullBrightness: 0.9,
  minSaturation: 0.45,
  fullSaturation: 0.7,
  intenseMinSaturation: 0.85,
  intenseFullSaturation: 0.93,
  maxShare: 0.08,
  hueSpan: 30,
  whiteBrightness: 0.9,
  whiteSaturation: 0.25,
  strength: 1,
  hues: [],
};

export const EMISSIVE_CONTACT = 0.5;

export const ATLAS = {
  maxPageSize: 2048,
  minPageSize: 64,
  padding: 1,
} as const;

export const ATLAS_PAGE_NAME: Record<SetFamily, string> = {
  hero: 'heroes',
  field: 'field',
  boss: 'bosses',
  stageProps: 'props',
};

export const DEFAULT_FPS = 10;
export const DEFAULT_LOOP = true;

export const MATERIAL = {
  inset: 0.08,
} as const;

export const PORTRAIT = {
  backdropDistance: 0.05,
  background: [28, 38, 58],
} as const;

export const PREVIEW = {
  scale: 4,
  maxWidth: 480,
  framePadding: 3,
  groupGap: 4,
  labelScale: 2,
  checkerSize: 2,
  checkerLight: 136,
  checkerDark: 116,
  label: [236, 240, 248],
  anchorLine: [255, 64, 96],
} as const;

export const STAGE_IDS: Record<StageId, true> = {
  meridian: true,
  tern: true,
  deepwell: true,
  skyhook: true,
  verdigris: true,
  kiln: true,
};
