import { createRaster } from '../pixel';
import type { Raster } from '../types';

const EMISSIVE_FLOOR = 28;

export function normalView(normal: Raster): Raster {
  const view = createRaster(normal.width, normal.height);
  for (let offset = 0; offset < normal.data.length; offset += 4) {
    if (normal.data[offset + 3] === 0) {
      continue;
    }
    const x = normal.data[offset] / 127.5 - 1;
    const y = normal.data[offset + 1] / 127.5 - 1;
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    view.data[offset] = normal.data[offset];
    view.data[offset + 1] = normal.data[offset + 1];
    view.data[offset + 2] = z * 127.5 + 127.5;
    view.data[offset + 3] = 255;
  }
  return view;
}

export function emissiveView(normal: Raster): Raster {
  const view = createRaster(normal.width, normal.height);
  for (let offset = 0; offset < normal.data.length; offset += 4) {
    if (normal.data[offset + 3] === 0) {
      continue;
    }
    const glow = EMISSIVE_FLOOR + (normal.data[offset + 2] / 255) * (255 - EMISSIVE_FLOOR);
    view.data[offset] = glow;
    view.data[offset + 1] = glow;
    view.data[offset + 2] = glow;
    view.data[offset + 3] = 255;
  }
  return view;
}
