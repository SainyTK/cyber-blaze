import type { Mask, Raster, Rect } from '../types';

export function createRaster(width: number, height: number): Raster {
  return { width, height, data: new Uint8ClampedArray(width * height * 4) };
}

export function cropRaster(source: Raster, rect: Rect): Raster {
  const target = createRaster(rect.width, rect.height);
  for (let y = 0; y < rect.height; y++) {
    const start = ((rect.y + y) * source.width + rect.x) * 4;
    target.data.set(source.data.subarray(start, start + rect.width * 4), y * rect.width * 4);
  }
  return target;
}

export function blitRaster(target: Raster, source: Raster, x: number, y: number): void {
  for (let row = 0; row < source.height; row++) {
    const start = row * source.width * 4;
    target.data.set(
      source.data.subarray(start, start + source.width * 4),
      ((y + row) * target.width + x) * 4,
    );
  }
}

export function maskOfRaster(raster: Raster): Mask {
  const data = new Uint8Array(raster.width * raster.height);
  for (let index = 0; index < data.length; index++) {
    data[index] = raster.data[index * 4 + 3] > 0 ? 1 : 0;
  }
  return { width: raster.width, height: raster.height, data };
}

export function applyMask(raster: Raster, mask: Mask): void {
  for (let index = 0; index < mask.data.length; index++) {
    raster.data[index * 4 + 3] = mask.data[index] === 1 ? 255 : 0;
  }
}

export function opaqueBounds(mask: Mask): Rect | null {
  let minX = mask.width;
  let minY = mask.height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++) {
      if (mask.data[y * mask.width + x] === 0) {
        continue;
      }
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
  }
  if (maxX < 0) {
    return null;
  }
  return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

export function fillTransparent(raster: Raster, color: readonly number[]): void {
  for (let offset = 0; offset < raster.data.length; offset += 4) {
    if (raster.data[offset + 3] === 0) {
      raster.data[offset] = color[0];
      raster.data[offset + 1] = color[1];
      raster.data[offset + 2] = color[2];
      raster.data[offset + 3] = 255;
    }
  }
}
