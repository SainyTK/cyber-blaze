import { DOWNSCALE, TRANSPARENT_INDEX } from '../constants';
import type { IndexedImage, SampleWindow } from '../types';
import { AROUND_STEPS } from './neighbours';

interface Tally {
  width: number;
  height: number;
  paletteSize: number;
  coverage: Float32Array;
  shares: Float32Array;
  winners: Uint8Array;
}

function coveredRange(start: number, pixelSize: number): [number, number] {
  const first = Math.ceil(start - 0.5);
  const end = Math.ceil(start + pixelSize - 0.5);
  if (end > first) {
    return [first, end];
  }
  const nearest = Math.floor(start + pixelSize / 2);
  return [nearest, nearest + 1];
}

function tallyVotes(source: IndexedImage, weights: Float32Array, window: SampleWindow): Tally {
  const paletteSize = weights.length;
  const pixelCount = window.width * window.height;
  const tally: Tally = {
    width: window.width,
    height: window.height,
    paletteSize,
    coverage: new Float32Array(pixelCount),
    shares: new Float32Array(pixelCount * paletteSize),
    winners: new Uint8Array(pixelCount).fill(TRANSPARENT_INDEX),
  };
  const votes = new Int32Array(paletteSize);
  for (let y = 0; y < window.height; y++) {
    const [top, bottom] = coveredRange(window.originY + y * window.pixelSize, window.pixelSize);
    for (let x = 0; x < window.width; x++) {
      const [left, right] = coveredRange(window.originX + x * window.pixelSize, window.pixelSize);
      votes.fill(0);
      let opaque = 0;
      for (let sourceY = Math.max(0, top); sourceY < Math.min(source.height, bottom); sourceY++) {
        const row = sourceY * source.width;
        for (let sourceX = Math.max(0, left); sourceX < Math.min(source.width, right); sourceX++) {
          const index = source.indices[row + sourceX];
          if (index !== TRANSPARENT_INDEX) {
            votes[index] += 1;
            opaque += 1;
          }
        }
      }
      if (opaque === 0) {
        continue;
      }
      const pixel = y * window.width + x;
      tally.coverage[pixel] = opaque / ((right - left) * (bottom - top));
      let weighted = 0;
      for (let index = 0; index < paletteSize; index++) {
        weighted += votes[index] * weights[index];
      }
      let winner = 0;
      for (let index = 0; index < paletteSize; index++) {
        const share = (votes[index] * weights[index]) / weighted;
        tally.shares[pixel * paletteSize + index] = share;
        if (share > tally.shares[pixel * paletteSize + winner]) {
          winner = index;
        }
      }
      tally.winners[pixel] = winner;
    }
  }
  return tally;
}

function coverageAt(tally: Tally, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= tally.width || y >= tally.height) {
    return 0;
  }
  return tally.coverage[y * tally.width + x];
}

function continuesAt(tally: Tally, x: number, y: number, alongX: number, alongY: number): boolean {
  for (let offset = -1; offset <= 1; offset++) {
    const coverage = coverageAt(tally, x + alongX + alongY * offset, y + alongY + alongX * offset);
    if (coverage >= DOWNSCALE.lineCoverage) {
      return true;
    }
  }
  return false;
}

function isThinLine(tally: Tally, x: number, y: number): boolean {
  const own = coverageAt(tally, x, y);
  if (own < DOWNSCALE.lineCoverage) {
    return false;
  }
  const runsAcross =
    own >= coverageAt(tally, x, y - 1) &&
    own > coverageAt(tally, x, y + 1) &&
    continuesAt(tally, x, y, -1, 0) &&
    continuesAt(tally, x, y, 1, 0);
  const runsDown =
    own >= coverageAt(tally, x - 1, y) &&
    own > coverageAt(tally, x + 1, y) &&
    continuesAt(tally, x, y, 0, -1) &&
    continuesAt(tally, x, y, 0, 1);
  return runsAcross || runsDown;
}

function pickOpaque(tally: Tally): IndexedImage {
  const indices = new Uint8Array(tally.width * tally.height).fill(TRANSPARENT_INDEX);
  for (let y = 0; y < tally.height; y++) {
    for (let x = 0; x < tally.width; x++) {
      const pixel = y * tally.width + x;
      if (tally.coverage[pixel] >= DOWNSCALE.alphaCoverage || isThinLine(tally, x, y)) {
        indices[pixel] = tally.winners[pixel];
      }
    }
  }
  return { width: tally.width, height: tally.height, indices };
}

function agreeingNeighbours(image: IndexedImage, x: number, y: number, color: number): number {
  let agreeing = 0;
  for (const [stepX, stepY] of AROUND_STEPS) {
    const nearX = x + stepX;
    const nearY = y + stepY;
    if (nearX < 0 || nearY < 0 || nearX >= image.width || nearY >= image.height) {
      continue;
    }
    if (image.indices[nearY * image.width + nearX] === color) {
      agreeing += 1;
    }
  }
  return agreeing;
}

function settleWithNeighbours(image: IndexedImage, tally: Tally): void {
  const { shares, paletteSize } = tally;
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      const pixel = y * image.width + x;
      if (image.indices[pixel] === TRANSPARENT_INDEX) {
        continue;
      }
      let best = image.indices[pixel];
      let bestScore = Number.NEGATIVE_INFINITY;
      for (let color = 0; color < paletteSize; color++) {
        const share = shares[pixel * paletteSize + color];
        if (share < DOWNSCALE.minShare) {
          continue;
        }
        const support = agreeingNeighbours(image, x, y, color) / AROUND_STEPS.length;
        const score = share + DOWNSCALE.cohesion * support;
        if (score > bestScore) {
          bestScore = score;
          best = color;
        }
      }
      image.indices[pixel] = best;
    }
  }
}

export function reduceByVote(
  source: IndexedImage,
  weights: Float32Array,
  window: SampleWindow,
): IndexedImage {
  const tally = tallyVotes(source, weights, window);
  const image = pickOpaque(tally);
  for (let pass = 0; pass < DOWNSCALE.cohesionPasses; pass++) {
    settleWithNeighbours(image, tally);
  }
  return image;
}
