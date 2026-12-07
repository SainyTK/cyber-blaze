import type { KeyArtProcess } from '../../types';
import { STAGE_IDS } from '../constants';
import { writeRaster } from '../io';
import { assetPath } from '../outputs';
import type { Raster } from '../types';
import { coverRect, pixelate } from './pixelate';

function keyArtPath(name: string): string {
  if (name in STAGE_IDS) {
    return assetPath('stages', name, 'keyart.png');
  }
  return assetPath('keyart', `${name}.png`);
}

export async function buildKeyArt(process: KeyArtProcess, raster: Raster): Promise<void> {
  const area = coverRect(raster, process.width, process.height, 'centre');
  const picture = pixelate(raster, area, process.width, process.height, process.paletteSize);
  await writeRaster(keyArtPath(process.name), picture);
}
