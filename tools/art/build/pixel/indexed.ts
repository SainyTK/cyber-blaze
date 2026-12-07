import { TRANSPARENT_INDEX } from '../constants';
import type { IndexedImage, Mask, Palette, Raster, Rect } from '../types';
import { createRaster } from './raster';

export function maskOfIndexed(image: IndexedImage): Mask {
  const data = new Uint8Array(image.indices.length);
  for (let index = 0; index < data.length; index++) {
    data[index] = image.indices[index] === TRANSPARENT_INDEX ? 0 : 1;
  }
  return { width: image.width, height: image.height, data };
}

export function cropIndexed(image: IndexedImage, rect: Rect): IndexedImage {
  const indices = new Uint8Array(rect.width * rect.height);
  for (let y = 0; y < rect.height; y++) {
    const start = (rect.y + y) * image.width + rect.x;
    indices.set(image.indices.subarray(start, start + rect.width), y * rect.width);
  }
  return { width: rect.width, height: rect.height, indices };
}

export function paintIndexed(image: IndexedImage, palette: Palette): Raster {
  const raster = createRaster(image.width, image.height);
  for (let index = 0; index < image.indices.length; index++) {
    const color = image.indices[index];
    if (color === TRANSPARENT_INDEX) {
      continue;
    }
    raster.data[index * 4] = palette.rgb[color * 3];
    raster.data[index * 4 + 1] = palette.rgb[color * 3 + 1];
    raster.data[index * 4 + 2] = palette.rgb[color * 3 + 2];
    raster.data[index * 4 + 3] = 255;
  }
  return raster;
}
