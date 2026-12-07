import { PALETTE, TRANSPARENT_INDEX } from '../constants';
import type { Palette, Raster, Rgb } from '../types';
import { oklabToRgb, writeOklab } from './oklab';

const BIN_COUNT = 1 << 15;
const LOOKUP_SIZE = 1 << 18;

export interface ColorHistogram {
  counts: Float64Array;
  sums: Float64Array;
}

export type AccentTest = (color: Rgb) => boolean;

interface ColorPoints {
  count: number;
  lab: Float32Array;
  weights: Float32Array;
  pixels: Float64Array;
}

interface Centers {
  size: number;
  lab: Float32Array;
}

export function createHistogram(): ColorHistogram {
  return { counts: new Float64Array(BIN_COUNT), sums: new Float64Array(BIN_COUNT * 3) };
}

export function countColors(histogram: ColorHistogram, raster: Raster): void {
  const { data } = raster;
  for (let offset = 0; offset < data.length; offset += 4) {
    if (data[offset + 3] === 0) {
      continue;
    }
    const bin =
      ((data[offset] >> 3) << 10) | ((data[offset + 1] >> 3) << 5) | (data[offset + 2] >> 3);
    histogram.counts[bin] += 1;
    histogram.sums[bin * 3] += data[offset];
    histogram.sums[bin * 3 + 1] += data[offset + 1];
    histogram.sums[bin * 3 + 2] += data[offset + 2];
  }
}

function binColor(histogram: ColorHistogram, bin: number): Rgb {
  const pixels = histogram.counts[bin];
  return [
    Math.round(histogram.sums[bin * 3] / pixels),
    Math.round(histogram.sums[bin * 3 + 1] / pixels),
    Math.round(histogram.sums[bin * 3 + 2] / pixels),
  ];
}

function markAccents(histogram: ColorHistogram, isAccent: AccentTest, total: number): Uint8Array {
  const flags = new Uint8Array(BIN_COUNT);
  let accentPixels = 0;
  for (let bin = 0; bin < BIN_COUNT; bin++) {
    if (histogram.counts[bin] >= PALETTE.minBinCount && isAccent(binColor(histogram, bin))) {
      flags[bin] = 1;
      accentPixels += histogram.counts[bin];
    }
  }
  if (accentPixels < total * PALETTE.minAccentShare) {
    flags.fill(0);
  }
  return flags;
}

function collectPoints(histogram: ColorHistogram, flags: Uint8Array, wanted: number): ColorPoints {
  const lab = new Float32Array(BIN_COUNT * 3);
  const weights = new Float32Array(BIN_COUNT);
  const pixels = new Float64Array(BIN_COUNT);
  let count = 0;
  for (let bin = 0; bin < BIN_COUNT; bin++) {
    if (histogram.counts[bin] < PALETTE.minBinCount || flags[bin] !== wanted) {
      continue;
    }
    const color = binColor(histogram, bin);
    writeOklab(lab, count * 3, color[0], color[1], color[2]);
    weights[count] = histogram.counts[bin] ** PALETTE.weightExponent;
    pixels[count] = histogram.counts[bin];
    count += 1;
  }
  return { count, lab, weights, pixels };
}

function squaredDistance(first: Float32Array, a: number, second: Float32Array, b: number): number {
  const lightness = first[a] - second[b];
  const greenRed = first[a + 1] - second[b + 1];
  const blueYellow = first[a + 2] - second[b + 2];
  return lightness * lightness + greenRed * greenRed + blueYellow * blueYellow;
}

function nearestCenter(centers: Float32Array, size: number, lab: Float32Array, at: number): number {
  let best = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (let center = 0; center < size; center++) {
    const distance = squaredDistance(centers, center * 3, lab, at);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = center;
    }
  }
  return best;
}

function seedCenters(points: ColorPoints, size: number): Float32Array {
  const centers = new Float32Array(size * 3);
  const reach = new Float32Array(points.count).fill(Number.POSITIVE_INFINITY);
  let chosen = 0;
  for (let point = 1; point < points.count; point++) {
    if (points.weights[point] > points.weights[chosen]) {
      chosen = point;
    }
  }
  for (let center = 0; center < size; center++) {
    centers.set(points.lab.subarray(chosen * 3, chosen * 3 + 3), center * 3);
    let bestScore = -1;
    for (let point = 0; point < points.count; point++) {
      reach[point] = Math.min(
        reach[point],
        squaredDistance(points.lab, point * 3, centers, center * 3),
      );
      const score = reach[point] * points.weights[point];
      if (score > bestScore) {
        bestScore = score;
        chosen = point;
      }
    }
  }
  return centers;
}

function refineCenters(points: ColorPoints, centers: Float32Array, size: number): void {
  const sums = new Float64Array(size * 3);
  const totals = new Float64Array(size);
  for (let point = 0; point < points.count; point++) {
    const center = nearestCenter(centers, size, points.lab, point * 3);
    const weight = points.weights[point];
    totals[center] += weight;
    sums[center * 3] += points.lab[point * 3] * weight;
    sums[center * 3 + 1] += points.lab[point * 3 + 1] * weight;
    sums[center * 3 + 2] += points.lab[point * 3 + 2] * weight;
  }
  for (let center = 0; center < size; center++) {
    if (totals[center] === 0) {
      continue;
    }
    centers[center * 3] = sums[center * 3] / totals[center];
    centers[center * 3 + 1] = sums[center * 3 + 1] / totals[center];
    centers[center * 3 + 2] = sums[center * 3 + 2] / totals[center];
  }
}

function closestPair(centers: Float32Array, size: number): [number, number, number] {
  let pair: [number, number, number] = [0, 0, Number.POSITIVE_INFINITY];
  for (let first = 0; first < size; first++) {
    for (let second = first + 1; second < size; second++) {
      const distance = squaredDistance(centers, first * 3, centers, second * 3);
      if (distance < pair[2]) {
        pair = [first, second, distance];
      }
    }
  }
  return pair;
}

function worstServedPoint(points: ColorPoints, centers: Float32Array, size: number): number {
  const tooClose = PALETTE.minSeparation * PALETTE.minSeparation;
  let worst = -1;
  let worstError = 0;
  for (let point = 0; point < points.count; point++) {
    const center = nearestCenter(centers, size, points.lab, point * 3);
    const distance = squaredDistance(centers, center * 3, points.lab, point * 3);
    if (distance < tooClose) {
      continue;
    }
    const error = distance * points.weights[point];
    if (error > worstError) {
      worstError = error;
      worst = point;
    }
  }
  return worst;
}

function spreadCenters(points: ColorPoints, centers: Float32Array, size: number): number {
  const tooClose = PALETTE.minSeparation * PALETTE.minSeparation;
  let active = size;
  for (let attempt = 0; attempt < size * 2; attempt++) {
    const [first, second, distance] = closestPair(centers, active);
    if (distance >= tooClose) {
      break;
    }
    for (let channel = 0; channel < 3; channel++) {
      const merged = (centers[first * 3 + channel] + centers[second * 3 + channel]) / 2;
      centers[first * 3 + channel] = merged;
      centers[second * 3 + channel] = merged;
    }
    const worst = worstServedPoint(points, centers, active);
    if (worst < 0) {
      centers.copyWithin(second * 3, (active - 1) * 3, active * 3);
      active -= 1;
    } else {
      centers.set(points.lab.subarray(worst * 3, worst * 3 + 3), second * 3);
    }
    for (let iteration = 0; iteration < PALETTE.spreadIterations; iteration++) {
      refineCenters(points, centers, active);
    }
  }
  return active;
}

function dropUnused(
  points: ColorPoints,
  centers: Float32Array,
  size: number,
  minPixels: number,
): number {
  const totals = new Float64Array(size);
  for (let point = 0; point < points.count; point++) {
    totals[nearestCenter(centers, size, points.lab, point * 3)] += points.pixels[point];
  }
  let busiest = 0;
  for (let center = 1; center < size; center++) {
    if (totals[center] > totals[busiest]) {
      busiest = center;
    }
  }
  let kept = 0;
  for (let center = 0; center < size; center++) {
    if (totals[center] < minPixels && center !== busiest) {
      continue;
    }
    centers.copyWithin(kept * 3, center * 3, center * 3 + 3);
    kept += 1;
  }
  for (let iteration = 0; iteration < PALETTE.spreadIterations; iteration++) {
    refineCenters(points, centers, kept);
  }
  return kept;
}

function cluster(points: ColorPoints, requested: number, minPixels: number): Centers {
  const size = Math.min(requested, points.count);
  if (size <= 0) {
    return { size: 0, lab: new Float32Array(0) };
  }
  const lab = seedCenters(points, size);
  for (let iteration = 0; iteration < PALETTE.iterations; iteration++) {
    refineCenters(points, lab, size);
  }
  const spread = spreadCenters(points, lab, size);
  return { size: dropUnused(points, lab, spread, minPixels), lab };
}

function paletteFromCenters(centers: Float32Array, size: number): Palette {
  const order = Array.from({ length: size }, (_, center) => center);
  order.sort((first, second) => centers[first * 3] - centers[second * 3]);
  const rgb = new Uint8Array(size * 3);
  const lab = new Float32Array(size * 3);
  order.forEach((center, index) => {
    const color = oklabToRgb(centers[center * 3], centers[center * 3 + 1], centers[center * 3 + 2]);
    rgb.set(color, index * 3);
    writeOklab(lab, index * 3, color[0], color[1], color[2]);
  });
  return { size, rgb, lab };
}

function noAccent(): boolean {
  return false;
}

export function buildPalette(
  histogram: ColorHistogram,
  requestedSize: number,
  isAccent: AccentTest = noAccent,
): Palette {
  const total = histogram.counts.reduce((sum, count) => sum + count, 0);
  const size = Math.max(1, Math.min(requestedSize, TRANSPARENT_INDEX));
  const minPixels = total * PALETTE.minUsage;
  const flags = markAccents(histogram, isAccent, total);
  const accents = cluster(
    collectPoints(histogram, flags, 1),
    Math.min(PALETTE.accentSlots, size - 1),
    minPixels,
  );
  const base = cluster(collectPoints(histogram, flags, 0), size - accents.size, minPixels);
  const combined = base.size + accents.size;
  if (combined === 0) {
    return { size: 1, rgb: new Uint8Array(3), lab: new Float32Array(3) };
  }
  const lab = new Float32Array(combined * 3);
  lab.set(base.lab.subarray(0, base.size * 3));
  lab.set(accents.lab.subarray(0, accents.size * 3), base.size * 3);
  return paletteFromCenters(lab, combined);
}

export function paletteUsage(histogram: ColorHistogram, palette: Palette): Float32Array {
  const usage = new Float32Array(palette.size);
  const lab = new Float32Array(3);
  let total = 0;
  for (let bin = 0; bin < BIN_COUNT; bin++) {
    const pixels = histogram.counts[bin];
    if (pixels === 0) {
      continue;
    }
    const color = binColor(histogram, bin);
    writeOklab(lab, 0, color[0], color[1], color[2]);
    usage[nearestCenter(palette.lab, palette.size, lab, 0)] += pixels;
    total += pixels;
  }
  return usage.map((pixels) => pixels / Math.max(1, total));
}

export function mapToPalette(raster: Raster, palette: Palette): Uint8Array {
  const { data } = raster;
  const indices = new Uint8Array(raster.width * raster.height).fill(TRANSPARENT_INDEX);
  const cache = new Int16Array(LOOKUP_SIZE).fill(-1);
  const lab = new Float32Array(3);
  for (let index = 0; index < indices.length; index++) {
    const offset = index * 4;
    if (data[offset + 3] === 0) {
      continue;
    }
    const key =
      ((data[offset] >> 2) << 12) | ((data[offset + 1] >> 2) << 6) | (data[offset + 2] >> 2);
    if (cache[key] < 0) {
      writeOklab(lab, 0, data[offset], data[offset + 1], data[offset + 2]);
      cache[key] = nearestCenter(palette.lab, palette.size, lab, 0);
    }
    indices[index] = cache[key];
  }
  return indices;
}
