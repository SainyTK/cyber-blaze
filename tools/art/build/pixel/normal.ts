import { NORMAL } from '../constants';
import type { Mask, Raster } from '../types';
import { distanceToOutside } from './distance';
import { writeOklab } from './oklab';
import { createRaster } from './raster';

export interface HeightField {
  width: number;
  height: number;
  values: Float32Array;
  wraps: boolean;
}

function heightAt(field: HeightField, x: number, y: number): number {
  if (field.wraps) {
    const wrappedX = (x + field.width) % field.width;
    const wrappedY = (y + field.height) % field.height;
    return field.values[wrappedY * field.width + wrappedX];
  }
  if (x < 0 || y < 0 || x >= field.width || y >= field.height) {
    return 0;
  }
  return field.values[y * field.width + x];
}

export function lightnessOf(raster: Raster): Float32Array {
  const lightness = new Float32Array(raster.width * raster.height);
  const lab = new Float32Array(3);
  for (let index = 0; index < lightness.length; index++) {
    const offset = index * 4;
    if (raster.data[offset + 3] === 0) {
      continue;
    }
    writeOklab(lab, 0, raster.data[offset], raster.data[offset + 1], raster.data[offset + 2]);
    lightness[index] = lab[0];
  }
  return lightness;
}

export function shapeHeight(mask: Mask, lightness: Float32Array): HeightField {
  const distances = distanceToOutside(mask);
  const values = new Float32Array(mask.width * mask.height);
  for (let index = 0; index < values.length; index++) {
    if (mask.data[index] === 0) {
      continue;
    }
    const inward = Math.min(1, (distances[index] - 0.5) / NORMAL.bevelRadius);
    const dome = Math.sqrt(1 - (1 - inward) * (1 - inward)) * NORMAL.bevelRadius;
    values[index] = dome + lightness[index] * NORMAL.detailHeight;
  }
  return { width: mask.width, height: mask.height, values, wraps: false };
}

export function surfaceHeight(width: number, height: number, lightness: Float32Array): HeightField {
  const values = new Float32Array(lightness.length);
  for (let index = 0; index < values.length; index++) {
    values[index] = lightness[index] * NORMAL.detailHeight;
  }
  return { width, height, values, wraps: true };
}

function blurOnce(field: HeightField): HeightField {
  const values = new Float32Array(field.values.length);
  for (let y = 0; y < field.height; y++) {
    for (let x = 0; x < field.width; x++) {
      values[y * field.width + x] =
        (heightAt(field, x - 1, y - 1) +
          heightAt(field, x + 1, y - 1) +
          heightAt(field, x - 1, y + 1) +
          heightAt(field, x + 1, y + 1) +
          2 *
            (heightAt(field, x, y - 1) +
              heightAt(field, x - 1, y) +
              heightAt(field, x + 1, y) +
              heightAt(field, x, y + 1)) +
          4 * heightAt(field, x, y)) /
        16;
    }
  }
  return { ...field, values };
}

function clampSlope(slope: number): number {
  return Math.min(NORMAL.maxSlope, Math.max(-NORMAL.maxSlope, slope));
}

export function encodeNormalMap(
  shape: HeightField,
  mask: Mask,
  emissive: Float32Array,
  strength: number,
): Raster {
  let field = shape;
  for (let pass = 0; pass < NORMAL.blurPasses; pass++) {
    field = blurOnce(field);
  }
  const raster = createRaster(field.width, field.height);
  for (let y = 0; y < field.height; y++) {
    for (let x = 0; x < field.width; x++) {
      const index = y * field.width + x;
      const offset = index * 4;
      if (mask.data[index] === 0) {
        raster.data[offset] = 128;
        raster.data[offset + 1] = 128;
        continue;
      }
      const right =
        heightAt(field, x + 1, y - 1) +
        2 * heightAt(field, x + 1, y) +
        heightAt(field, x + 1, y + 1);
      const left =
        heightAt(field, x - 1, y - 1) +
        2 * heightAt(field, x - 1, y) +
        heightAt(field, x - 1, y + 1);
      const below =
        heightAt(field, x - 1, y + 1) +
        2 * heightAt(field, x, y + 1) +
        heightAt(field, x + 1, y + 1);
      const above =
        heightAt(field, x - 1, y - 1) +
        2 * heightAt(field, x, y - 1) +
        heightAt(field, x + 1, y - 1);
      const slopeX = clampSlope(((right - left) / 8) * strength);
      const slopeY = clampSlope(((below - above) / 8) * strength);
      const length = Math.hypot(slopeX, slopeY, 1);
      raster.data[offset] = Math.round((-slopeX / length) * 127.5 + 127.5);
      raster.data[offset + 1] = Math.round((slopeY / length) * 127.5 + 127.5);
      raster.data[offset + 2] = Math.round(Math.min(1, Math.max(0, emissive[index])) * 255);
      raster.data[offset + 3] = 255;
    }
  }
  return raster;
}
