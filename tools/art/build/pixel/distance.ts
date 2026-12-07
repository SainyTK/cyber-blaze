import type { Mask } from '../types';

const FAR = 1e12;

interface LineScratch {
  values: Float64Array;
  result: Float64Array;
  hull: Int32Array;
  bounds: Float64Array;
}

function createScratch(length: number): LineScratch {
  return {
    values: new Float64Array(length),
    result: new Float64Array(length),
    hull: new Int32Array(length),
    bounds: new Float64Array(length + 1),
  };
}

function transformLine(scratch: LineScratch, length: number): void {
  const { values, result, hull, bounds } = scratch;
  const crossing = (later: number, earlier: number): number =>
    (values[later] + later * later - (values[earlier] + earlier * earlier)) /
    (2 * later - 2 * earlier);
  let last = 0;
  hull[0] = 0;
  bounds[0] = -FAR;
  bounds[1] = FAR;
  for (let position = 1; position < length; position++) {
    let start = crossing(position, hull[last]);
    while (start <= bounds[last]) {
      last -= 1;
      start = crossing(position, hull[last]);
    }
    last += 1;
    hull[last] = position;
    bounds[last] = start;
    bounds[last + 1] = FAR;
  }
  let segment = 0;
  for (let position = 0; position < length; position++) {
    while (bounds[segment + 1] < position) {
      segment += 1;
    }
    const delta = position - hull[segment];
    result[position] = delta * delta + values[hull[segment]];
  }
}

export function distanceToOutside(mask: Mask): Float32Array {
  const paddedWidth = mask.width + 2;
  const paddedHeight = mask.height + 2;
  const squared = new Float64Array(paddedWidth * paddedHeight);
  for (let y = 0; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++) {
      if (mask.data[y * mask.width + x] === 1) {
        squared[(y + 1) * paddedWidth + x + 1] = FAR;
      }
    }
  }
  const scratch = createScratch(Math.max(paddedWidth, paddedHeight));
  for (let x = 0; x < paddedWidth; x++) {
    for (let y = 0; y < paddedHeight; y++) {
      scratch.values[y] = squared[y * paddedWidth + x];
    }
    transformLine(scratch, paddedHeight);
    for (let y = 0; y < paddedHeight; y++) {
      squared[y * paddedWidth + x] = scratch.result[y];
    }
  }
  for (let y = 0; y < paddedHeight; y++) {
    for (let x = 0; x < paddedWidth; x++) {
      scratch.values[x] = squared[y * paddedWidth + x];
    }
    transformLine(scratch, paddedWidth);
    for (let x = 0; x < paddedWidth; x++) {
      squared[y * paddedWidth + x] = scratch.result[x];
    }
  }
  const distances = new Float32Array(mask.width * mask.height);
  for (let y = 0; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++) {
      distances[y * mask.width + x] = Math.sqrt(squared[(y + 1) * paddedWidth + x + 1]);
    }
  }
  return distances;
}
