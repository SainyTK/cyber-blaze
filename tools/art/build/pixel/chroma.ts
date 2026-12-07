import type { Rgb } from '../types';

export interface ChromaAxis {
  direction: Rgb;
  strength: number;
}

export function chromaAxisOf(color: Rgb): ChromaAxis {
  const mean = (color[0] + color[1] + color[2]) / 3;
  const chroma: Rgb = [color[0] - mean, color[1] - mean, color[2] - mean];
  const strength = Math.hypot(chroma[0], chroma[1], chroma[2]);
  const length = strength || 1;
  return { direction: [chroma[0] / length, chroma[1] / length, chroma[2] / length], strength };
}

export function chromaAlong(data: Uint8ClampedArray, offset: number, axis: ChromaAxis): number {
  const mean = (data[offset] + data[offset + 1] + data[offset + 2]) / 3;
  return (
    (data[offset] - mean) * axis.direction[0] +
    (data[offset + 1] - mean) * axis.direction[1] +
    (data[offset + 2] - mean) * axis.direction[2]
  );
}

export function backdropShare(
  data: Uint8ClampedArray,
  offset: number,
  axis: ChromaAxis,
  hueSlack: number,
): number {
  const mean = (data[offset] + data[offset + 1] + data[offset + 2]) / 3;
  const along = chromaAlong(data, offset, axis);
  if (along <= 0 || axis.strength === 0) {
    return 0;
  }
  const aside = Math.hypot(
    data[offset] - mean - along * axis.direction[0],
    data[offset + 1] - mean - along * axis.direction[1],
    data[offset + 2] - mean - along * axis.direction[2],
  );
  if (aside > along * hueSlack) {
    return 0;
  }
  return along / axis.strength;
}
