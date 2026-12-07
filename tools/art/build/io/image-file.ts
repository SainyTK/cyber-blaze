import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import sharp from 'sharp';
import type { Raster } from '../types';

export async function readRaster(path: string): Promise<Raster> {
  const { data, info } = await sharp(path)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return {
    width: info.width,
    height: info.height,
    data: new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength),
  };
}

export async function writeRaster(path: string, raster: Raster): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  const pixels = Buffer.from(raster.data.buffer, raster.data.byteOffset, raster.data.byteLength);
  await sharp(pixels, { raw: { width: raster.width, height: raster.height, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(path);
}
