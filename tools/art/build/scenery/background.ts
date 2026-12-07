import type { BackgroundProcess } from '../../types';
import { writeRaster } from '../io';
import { assetPath } from '../outputs';
import { cutOut, hasRealAlpha, isBackdropFlat, sampleBackdrop } from '../pixel';
import type { Raster } from '../types';
import { coverRect, pixelate } from './pixelate';

function makeOpaque(raster: Raster): void {
  for (let offset = 3; offset < raster.data.length; offset += 4) {
    raster.data[offset] = 255;
  }
}

function cutLayer(jobId: string, raster: Raster): void {
  if (!hasRealAlpha(raster) && !isBackdropFlat(raster, sampleBackdrop(raster))) {
    console.warn(`${jobId}: no alpha channel and no flat backdrop, layer kept opaque`);
    makeOpaque(raster);
    return;
  }
  cutOut(raster, 1, false);
}

export async function buildBackground(
  jobId: string,
  process: BackgroundProcess,
  raster: Raster,
): Promise<void> {
  if (process.layer === 'sky') {
    makeOpaque(raster);
  } else {
    cutLayer(jobId, raster);
  }
  const gravity = process.layer === 'sky' ? 'centre' : 'bottom';
  const area = coverRect(raster, process.width, process.height, gravity);
  const picture = pixelate(raster, area, process.width, process.height, process.paletteSize);
  await writeRaster(assetPath('stages', process.stage, `${process.layer}.png`), picture);
}
