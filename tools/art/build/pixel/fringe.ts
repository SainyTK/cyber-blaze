import { KEYING } from '../constants';
import type { Mask, Raster, Rgb } from '../types';
import { type ChromaAxis, chromaAlong, chromaAxisOf } from './chroma';
import { edgeDepth } from './depth';
import { AROUND_STEPS } from './neighbours';

function despillPixel(raster: Raster, offset: number, axis: ChromaAxis): void {
  const spill = chromaAlong(raster.data, offset, axis);
  if (spill <= 0) {
    return;
  }
  const amount = spill * KEYING.despill;
  raster.data[offset] -= amount * axis.direction[0];
  raster.data[offset + 1] -= amount * axis.direction[1];
  raster.data[offset + 2] -= amount * axis.direction[2];
}

function pullFromInside(raster: Raster, depth: Uint8Array, x: number, y: number): void {
  const { width, height, data } = raster;
  const layer = depth[y * width + x];
  let red = 0;
  let green = 0;
  let blue = 0;
  let count = 0;
  for (const [stepX, stepY] of AROUND_STEPS) {
    const nearX = x + stepX;
    const nearY = y + stepY;
    if (nearX < 0 || nearY < 0 || nearX >= width || nearY >= height) {
      continue;
    }
    const near = nearY * width + nearX;
    if (depth[near] > layer) {
      red += data[near * 4];
      green += data[near * 4 + 1];
      blue += data[near * 4 + 2];
      count += 1;
    }
  }
  if (count === 0) {
    return;
  }
  const offset = (y * width + x) * 4;
  data[offset] = red / count;
  data[offset + 1] = green / count;
  data[offset + 2] = blue / count;
}

export function removeFringe(
  raster: Raster,
  mask: Mask,
  backdrop: Rgb,
  despillDepth: number,
  edgeCounts: boolean,
): void {
  const { width, height } = raster;
  const pullLimit = KEYING.erode + KEYING.fringeDepth;
  const despillLimit = KEYING.erode + despillDepth;
  const depth = edgeDepth(mask, Math.max(pullLimit, despillLimit), edgeCounts);
  const axis = chromaAxisOf(backdrop);
  for (let index = 0; index < depth.length; index++) {
    if (depth[index] === 0) {
      continue;
    }
    if (depth[index] <= KEYING.erode) {
      mask.data[index] = 0;
      depth[index] = 0;
      continue;
    }
    if (depth[index] <= despillLimit) {
      despillPixel(raster, index * 4, axis);
    }
  }
  for (let layer = pullLimit; layer > KEYING.erode; layer--) {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (depth[y * width + x] === layer) {
          pullFromInside(raster, depth, x, y);
        }
      }
    }
  }
}
