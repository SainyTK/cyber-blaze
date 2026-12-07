import {
  DEFAULT_PROPS_PALETTE_SIZE,
  DEFAULT_SHEET_PALETTE_SIZE,
  DOWNSCALE,
  EMISSIVE,
  EMISSIVE_CONTACT,
} from '../constants';
import { familyOf } from '../family';
import {
  buildPalette,
  countColors,
  createHistogram,
  isIntense,
  paletteGlow,
  paletteUsage,
  withOutlineShades,
} from '../pixel';
import type { EmissiveSettings, Palette } from '../types';
import type { FrameStyle } from './frame';
import type { LoadedSheet } from './sheet';

export type SetStyle = Omit<FrameStyle, 'outline' | 'anchor'>;

function paletteSizeFor(setName: string, sheets: LoadedSheet[]): number {
  const requested = sheets.find((sheet) => sheet.job.process.paletteSize !== undefined);
  if (requested?.job.process.paletteSize !== undefined) {
    return requested.job.process.paletteSize;
  }
  if (sheets.every((sheet) => sheet.job.process.type === 'props')) {
    return DEFAULT_PROPS_PALETTE_SIZE;
  }
  return DEFAULT_SHEET_PALETTE_SIZE[familyOf(setName)];
}

function emissiveFor(sheets: LoadedSheet[]): EmissiveSettings {
  let settings: EmissiveSettings = EMISSIVE;
  for (const sheet of sheets) {
    settings = { ...settings, ...sheet.job.process.emissive };
  }
  return settings;
}

function voteWeights(palette: Palette, glow: Float32Array): Float32Array {
  return glow.map((strength, color) => {
    if (strength >= EMISSIVE_CONTACT) {
      return DOWNSCALE.accentWeight;
    }
    if (palette.lab[color * 3] <= palette.lab[0] + DOWNSCALE.darkBand) {
      return DOWNSCALE.darkWeight;
    }
    return 1;
  });
}

export function setStyle(setName: string, sheets: LoadedSheet[]): SetStyle {
  const histogram = createHistogram();
  for (const sheet of sheets) {
    for (const cell of sheet.cells) {
      if (cell) {
        countColors(histogram, cell.raster);
      }
    }
  }
  const emissive = emissiveFor(sheets);
  const palette = buildPalette(histogram, paletteSizeFor(setName, sheets), (color) =>
    isIntense(color, emissive),
  );
  const glow = paletteGlow(palette, paletteUsage(histogram, palette), emissive);
  return {
    palette,
    shaded: withOutlineShades(palette),
    voteWeights: voteWeights(palette, glow),
    glow,
    emissive,
  };
}

export function frameStyle(sheet: LoadedSheet, style: SetStyle): FrameStyle {
  const { process } = sheet.job;
  return {
    ...style,
    outline: process.outline !== false,
    anchor: process.anchor ?? 'feet',
  };
}
