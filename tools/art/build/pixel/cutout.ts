import { KEYING } from '../constants';
import type { Mask, Raster } from '../types';
import { removeFringe } from './fringe';
import { hasRealAlpha, keyBorderRegion, keyByAlpha, keyByBackdrop, sampleBackdrop } from './key';
import { applyMask } from './raster';

export function cutOut(raster: Raster, tolerance: number, edgeCounts: boolean): Mask {
  if (hasRealAlpha(raster)) {
    const mask = keyByAlpha(raster);
    removeFringe(raster, mask, [...KEYING.matte], KEYING.fringeDepth, edgeCounts);
    applyMask(raster, mask);
    return mask;
  }
  const backdrop = sampleBackdrop(raster);
  const mask = keyByBackdrop(raster, backdrop, tolerance);
  removeFringe(raster, mask, backdrop, KEYING.despillDepth, edgeCounts);
  applyMask(raster, mask);
  return mask;
}

export function cutOutBorderRegion(raster: Raster, reach: number): Mask {
  const backdrop = sampleBackdrop(raster);
  const mask = keyBorderRegion(raster, backdrop, reach);
  removeFringe(raster, mask, backdrop, KEYING.fringeDepth, false);
  applyMask(raster, mask);
  return mask;
}
