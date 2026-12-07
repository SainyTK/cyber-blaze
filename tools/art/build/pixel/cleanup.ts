import { CLEANUP, TRANSPARENT_INDEX } from '../constants';
import type { IndexedImage, Palette } from '../types';
import { labelComponents } from './components';
import { maskOfIndexed } from './indexed';
import { AROUND_STEPS, SIDE_STEPS } from './neighbours';

function colorAt(image: IndexedImage, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= image.width || y >= image.height) {
    return TRANSPARENT_INDEX;
  }
  return image.indices[y * image.width + x];
}

function mostCommon(colors: number[]): number {
  let winner = colors[0];
  let winnerCount = 0;
  for (const candidate of colors) {
    const count = colors.filter((color) => color === candidate).length;
    if (count > winnerCount) {
      winner = candidate;
      winnerCount = count;
    }
  }
  return winner;
}

function fillHoles(image: IndexedImage): void {
  const filled = image.indices.slice();
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      if (colorAt(image, x, y) !== TRANSPARENT_INDEX) {
        continue;
      }
      const sides = SIDE_STEPS.map(([stepX, stepY]) => colorAt(image, x + stepX, y + stepY));
      if (sides.every((color) => color !== TRANSPARENT_INDEX)) {
        filled[y * image.width + x] = mostCommon(sides);
      }
    }
  }
  image.indices.set(filled);
}

function removeOrphans(image: IndexedImage): void {
  const { labels, components } = labelComponents(maskOfIndexed(image));
  const largest = components.reduce((area, component) => Math.max(area, component.area), 0);
  for (let index = 0; index < labels.length; index++) {
    if (labels[index] === 0) {
      continue;
    }
    const area = components[labels[index] - 1].area;
    if (area <= CLEANUP.orphanArea && area < largest) {
      image.indices[index] = TRANSPARENT_INDEX;
    }
  }
}

function paletteDistance(palette: Palette, first: number, second: number): number {
  return Math.hypot(
    palette.lab[first * 3] - palette.lab[second * 3],
    palette.lab[first * 3 + 1] - palette.lab[second * 3 + 1],
    palette.lab[first * 3 + 2] - palette.lab[second * 3 + 2],
  );
}

function blendLonePixels(image: IndexedImage, palette: Palette): void {
  const blended = image.indices.slice();
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      const own = colorAt(image, x, y);
      if (own === TRANSPARENT_INDEX) {
        continue;
      }
      const around = AROUND_STEPS.map(([stepX, stepY]) => colorAt(image, x + stepX, y + stepY));
      const opaque = around.filter((color) => color !== TRANSPARENT_INDEX);
      if (opaque.length === 0 || opaque.includes(own)) {
        continue;
      }
      const common = mostCommon(opaque);
      if (paletteDistance(palette, own, common) < CLEANUP.blendDistance) {
        blended[y * image.width + x] = common;
      }
    }
  }
  image.indices.set(blended);
}

export function cleanPixels(image: IndexedImage, palette: Palette): void {
  fillHoles(image);
  removeOrphans(image);
  blendLonePixels(image, palette);
}
