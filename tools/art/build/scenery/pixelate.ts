import {
  buildPalette,
  cleanPixels,
  countColors,
  createHistogram,
  cropRaster,
  mapToPalette,
  paintIndexed,
  reduceByVote,
} from '../pixel';
import type { Raster, Rect } from '../types';

export type Gravity = 'centre' | 'bottom';

export function coverRect(
  source: Raster,
  targetWidth: number,
  targetHeight: number,
  gravity: Gravity,
): Rect {
  const pixelSize = Math.min(source.width / targetWidth, source.height / targetHeight);
  const width = targetWidth * pixelSize;
  const height = targetHeight * pixelSize;
  const spareHeight = source.height - height;
  return {
    x: (source.width - width) / 2,
    y: gravity === 'bottom' ? spareHeight : spareHeight / 2,
    width,
    height,
  };
}

export function pixelate(
  source: Raster,
  area: Rect,
  width: number,
  height: number,
  paletteSize: number,
): Raster {
  const left = Math.max(0, Math.floor(area.x));
  const top = Math.max(0, Math.floor(area.y));
  const crop = cropRaster(source, {
    x: left,
    y: top,
    width: Math.min(source.width, Math.ceil(area.x + area.width)) - left,
    height: Math.min(source.height, Math.ceil(area.y + area.height)) - top,
  });
  const histogram = createHistogram();
  countColors(histogram, crop);
  const palette = buildPalette(histogram, paletteSize);
  const indexed = {
    width: crop.width,
    height: crop.height,
    indices: mapToPalette(crop, palette),
  };
  const reduced = reduceByVote(indexed, new Float32Array(palette.size).fill(1), {
    originX: area.x - left,
    originY: area.y - top,
    pixelSize: area.width / width,
    width,
    height,
  });
  cleanPixels(reduced, palette);
  return paintIndexed(reduced, palette);
}
