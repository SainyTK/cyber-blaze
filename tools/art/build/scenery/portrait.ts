import type { PortraitProcess } from '../../types';
import { PORTRAIT } from '../constants';
import { writeRaster } from '../io';
import { assetPath } from '../outputs';
import { cutOutBorderRegion, fillTransparent } from '../pixel';
import type { Raster } from '../types';
import { coverRect, pixelate } from './pixelate';

export async function buildPortrait(process: PortraitProcess, raster: Raster): Promise<void> {
  cutOutBorderRegion(raster, PORTRAIT.backdropDistance);
  const area = coverRect(raster, process.size, process.size, 'centre');
  const picture = pixelate(raster, area, process.size, process.size, process.paletteSize);
  fillTransparent(picture, PORTRAIT.background);
  await writeRaster(assetPath('portraits', `${process.hero}.png`), picture);
}
