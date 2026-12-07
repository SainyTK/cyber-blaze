import { NORMAL } from '../constants';
import {
  cleanPixels,
  cropIndexed,
  drawOutline,
  emissiveMask,
  encodeNormalMap,
  lightnessOf,
  mapToPalette,
  maskOfIndexed,
  opaqueBounds,
  paintIndexed,
  reduceByVote,
  shapeHeight,
} from '../pixel';
import type { AnchorMode, EmissiveSettings, Palette, Raster } from '../types';
import { type AnchorProbe, probeAnchor } from './anchor';
import type { SheetCell } from './cells';

export interface FrameStyle {
  palette: Palette;
  shaded: Palette;
  voteWeights: Float32Array;
  glow: Float32Array;
  outline: boolean;
  emissive: EmissiveSettings;
  anchor: AnchorMode;
}

export interface DraftFrame {
  albedo: Raster;
  normal: Raster;
  probe: AnchorProbe;
}

export function renderFrame(cell: SheetCell, scale: number, style: FrameStyle): DraftFrame | null {
  const source = {
    width: cell.raster.width,
    height: cell.raster.height,
    indices: mapToPalette(cell.raster, style.palette),
  };
  const pixelSize = 1 / scale;
  const width = Math.max(1, Math.ceil(cell.raster.width * scale));
  const height = Math.max(1, Math.ceil(cell.raster.height * scale));
  const reduced = reduceByVote(source, style.voteWeights, {
    originX: (cell.raster.width - width * pixelSize) / 2,
    originY: cell.raster.height - height * pixelSize,
    pixelSize,
    width,
    height,
  });
  cleanPixels(reduced, style.palette);
  const bounds = opaqueBounds(maskOfIndexed(reduced));
  if (!bounds) {
    return null;
  }
  const image = cropIndexed(reduced, bounds);
  const emissive = emissiveMask(image, style.palette, style.glow, style.emissive);
  if (style.outline) {
    drawOutline(image, style.palette, emissive);
  }
  const albedo = paintIndexed(image, style.shaded);
  const mask = maskOfIndexed(image);
  const height3d = shapeHeight(mask, lightnessOf(albedo));
  return {
    albedo,
    normal: encodeNormalMap(height3d, mask, emissive, NORMAL.strength),
    probe: probeAnchor(mask, style.anchor),
  };
}
