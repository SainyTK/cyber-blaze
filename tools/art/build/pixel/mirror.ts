import type { Raster } from '../types';
import { createRaster } from './raster';

export function mirrorTile(tile: Raster): Raster {
  const target = createRaster(tile.width * 2, tile.height * 2);
  for (let y = 0; y < target.height; y++) {
    const sourceY = y < tile.height ? y : target.height - 1 - y;
    for (let x = 0; x < target.width; x++) {
      const sourceX = x < tile.width ? x : target.width - 1 - x;
      const from = (sourceY * tile.width + sourceX) * 4;
      target.data.set(tile.data.subarray(from, from + 4), (y * target.width + x) * 4);
    }
  }
  return target;
}
