import { OUTLINE, TRANSPARENT_INDEX } from '../constants';
import type { IndexedImage, Palette } from '../types';
import { AROUND_STEPS, SIDE_STEPS } from './neighbours';
import { oklabToRgb, writeOklab } from './oklab';

function mix(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

export function withOutlineShades(palette: Palette): Palette {
  const size = palette.size * 2;
  const rgb = new Uint8Array(size * 3);
  const lab = new Float32Array(size * 3);
  rgb.set(palette.rgb);
  lab.set(palette.lab);
  for (let color = 0; color < palette.size; color++) {
    const shade = oklabToRgb(
      Math.min(
        mix(palette.lab[color * 3], palette.lab[0], OUTLINE.strength),
        palette.lab[0] + OUTLINE.shadeMargin,
      ),
      mix(palette.lab[color * 3 + 1], palette.lab[1], OUTLINE.strength),
      mix(palette.lab[color * 3 + 2], palette.lab[2], OUTLINE.strength),
    );
    const slot = (palette.size + color) * 3;
    rgb.set(shade, slot);
    writeOklab(lab, slot, shade[0], shade[1], shade[2]);
  }
  return { size, rgb, lab };
}

function isOpaque(image: IndexedImage, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= image.width || y >= image.height) {
    return false;
  }
  return image.indices[y * image.width + x] !== TRANSPARENT_INDEX;
}

function findEdges(image: IndexedImage): Uint8Array {
  const edges = new Uint8Array(image.width * image.height);
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      if (!isOpaque(image, x, y)) {
        continue;
      }
      if (SIDE_STEPS.some(([stepX, stepY]) => !isOpaque(image, x + stepX, y + stepY))) {
        edges[y * image.width + x] = 1;
      }
    }
  }
  return edges;
}

function interiorColor(image: IndexedImage, edges: Uint8Array, x: number, y: number): number {
  const votes = new Map<number, number>();
  for (const [stepX, stepY] of AROUND_STEPS) {
    const nearX = x + stepX;
    const nearY = y + stepY;
    if (!isOpaque(image, nearX, nearY) || edges[nearY * image.width + nearX] === 1) {
      continue;
    }
    const color = image.indices[nearY * image.width + nearX];
    votes.set(color, (votes.get(color) ?? 0) + 1);
  }
  let winner = image.indices[y * image.width + x];
  let winnerVotes = 0;
  for (const [color, count] of votes) {
    if (count > winnerVotes) {
      winner = color;
      winnerVotes = count;
    }
  }
  return winner;
}

export function drawOutline(image: IndexedImage, palette: Palette, emissive: Float32Array): void {
  const edges = findEdges(image);
  const outlined = image.indices.slice();
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      const index = y * image.width + x;
      if (edges[index] === 0 || emissive[index] >= OUTLINE.emissiveExempt) {
        continue;
      }
      if (palette.lab[image.indices[index] * 3] <= palette.lab[0] + OUTLINE.darkMargin) {
        continue;
      }
      outlined[index] = palette.size + interiorColor(image, edges, x, y);
      emissive[index] = 0;
    }
  }
  image.indices.set(outlined);
}
