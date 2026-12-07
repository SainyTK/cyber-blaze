import { KEYING } from '../constants';
import type { Mask, Raster, Rgb } from '../types';
import { backdropShare, chromaAxisOf } from './chroma';
import { writeOklab } from './oklab';

function median(values: number[]): number {
  const sorted = [...values].sort((first, second) => first - second);
  return sorted[sorted.length >> 1];
}

function isBorderPixel(raster: Raster, x: number, y: number): boolean {
  const ring = KEYING.borderRing;
  return x < ring || y < ring || x >= raster.width - ring || y >= raster.height - ring;
}

function forEachBorderPixel(raster: Raster, visit: (offset: number) => void): void {
  for (let y = 0; y < raster.height; y++) {
    for (let x = 0; x < raster.width; x++) {
      if (isBorderPixel(raster, x, y)) {
        visit((y * raster.width + x) * 4);
      }
    }
  }
}

function backdropDistances(raster: Raster, backdrop: Rgb): Float32Array {
  const count = raster.width * raster.height;
  const distances = new Float32Array(count);
  const lab = new Float32Array(6);
  writeOklab(lab, 0, backdrop[0], backdrop[1], backdrop[2]);
  for (let index = 0; index < count; index++) {
    const offset = index * 4;
    writeOklab(lab, 3, raster.data[offset], raster.data[offset + 1], raster.data[offset + 2]);
    distances[index] = Math.hypot(lab[3] - lab[0], lab[4] - lab[1], lab[5] - lab[2]);
  }
  return distances;
}

export function sampleBackdrop(raster: Raster): Rgb {
  const reds: number[] = [];
  const greens: number[] = [];
  const blues: number[] = [];
  forEachBorderPixel(raster, (offset) => {
    reds.push(raster.data[offset]);
    greens.push(raster.data[offset + 1]);
    blues.push(raster.data[offset + 2]);
  });
  return [median(reds), median(greens), median(blues)];
}

export function isBackdropFlat(raster: Raster, backdrop: Rgb): boolean {
  const lab = new Float32Array(6);
  writeOklab(lab, 0, backdrop[0], backdrop[1], backdrop[2]);
  let total = 0;
  let matching = 0;
  forEachBorderPixel(raster, (offset) => {
    writeOklab(lab, 3, raster.data[offset], raster.data[offset + 1], raster.data[offset + 2]);
    total += 1;
    if (Math.hypot(lab[3] - lab[0], lab[4] - lab[1], lab[5] - lab[2]) < KEYING.backdropDistance) {
      matching += 1;
    }
  });
  return matching >= total * KEYING.flatBorderShare;
}

export function hasRealAlpha(raster: Raster): boolean {
  const count = raster.width * raster.height;
  let transparent = 0;
  for (let index = 0; index < count; index++) {
    if (raster.data[index * 4 + 3] < KEYING.alphaThreshold) {
      transparent += 1;
    }
  }
  return transparent >= count * KEYING.realAlphaShare;
}

export function keyByAlpha(raster: Raster): Mask {
  const data = new Uint8Array(raster.width * raster.height);
  for (let index = 0; index < data.length; index++) {
    data[index] = raster.data[index * 4 + 3] >= KEYING.alphaThreshold ? 1 : 0;
  }
  return { width: raster.width, height: raster.height, data };
}

export function keyByBackdrop(raster: Raster, backdrop: Rgb, tolerance: number): Mask {
  const distances = backdropDistances(raster, backdrop);
  const certain = KEYING.backdropDistance * tolerance;
  const axis = chromaAxisOf(backdrop);
  const mostlyBackdrop =
    axis.strength >= KEYING.minBackdropChroma
      ? KEYING.spillShare / tolerance
      : Number.POSITIVE_INFINITY;
  const data = new Uint8Array(raster.width * raster.height).fill(1);
  for (let index = 0; index < data.length; index++) {
    if (
      distances[index] < certain ||
      backdropShare(raster.data, index * 4, axis, KEYING.hueSlack) >= mostlyBackdrop
    ) {
      data[index] = 0;
    }
  }
  return { width: raster.width, height: raster.height, data };
}

export function keyBorderRegion(raster: Raster, backdrop: Rgb, reach: number): Mask {
  const { width, height } = raster;
  const count = width * height;
  const distances = backdropDistances(raster, backdrop);
  const data = new Uint8Array(count).fill(1);
  const queue = new Int32Array(count);
  let tail = 0;
  const claim = (index: number): void => {
    if (data[index] === 1 && distances[index] < reach) {
      data[index] = 0;
      queue[tail] = index;
      tail += 1;
    }
  };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
        claim(y * width + x);
      }
    }
  }
  for (let head = 0; head < tail; head++) {
    const index = queue[head];
    const x = index % width;
    if (x > 0) {
      claim(index - 1);
    }
    if (x < width - 1) {
      claim(index + 1);
    }
    if (index >= width) {
      claim(index - width);
    }
    if (index < count - width) {
      claim(index + width);
    }
  }
  return { width, height, data };
}
