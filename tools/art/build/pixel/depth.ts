import type { Mask } from '../types';

function touchesOutside(mask: Mask, x: number, y: number, edgeCounts: boolean): boolean {
  const { width, height, data } = mask;
  if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
    if (edgeCounts) {
      return true;
    }
  }
  const index = y * width + x;
  return (
    (x > 0 && data[index - 1] === 0) ||
    (x < width - 1 && data[index + 1] === 0) ||
    (y > 0 && data[index - width] === 0) ||
    (y < height - 1 && data[index + width] === 0)
  );
}

export function edgeDepth(mask: Mask, limit: number, edgeCounts: boolean): Uint8Array {
  const { width, height, data } = mask;
  const depth = new Uint8Array(width * height);
  let frontier: number[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      if (data[index] === 1 && touchesOutside(mask, x, y, edgeCounts)) {
        depth[index] = 1;
        frontier.push(index);
      }
    }
  }
  for (let layer = 2; layer <= limit; layer++) {
    const next: number[] = [];
    const claim = (index: number): void => {
      if (data[index] === 1 && depth[index] === 0) {
        depth[index] = layer;
        next.push(index);
      }
    };
    for (const index of frontier) {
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
      if (index < data.length - width) {
        claim(index + width);
      }
    }
    frontier = next;
  }
  for (let index = 0; index < data.length; index++) {
    if (data[index] === 1 && depth[index] === 0) {
      depth[index] = limit + 1;
    }
  }
  return depth;
}
