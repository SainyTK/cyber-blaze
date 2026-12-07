export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export type Direction = 'up' | 'down' | 'left' | 'right';

const OFF_BEAM_WEIGHT = 2;

function rangeGap(startA: number, endA: number, startB: number, endB: number): number {
  if (endA <= startB) {
    return startB - endA;
  }
  if (endB <= startA) {
    return startA - endB;
  }
  return 0;
}

function centerX(box: Box): number {
  return (box.left + box.right) / 2;
}

function centerY(box: Box): number {
  return (box.top + box.bottom) / 2;
}

function facingGap(origin: Box, box: Box, direction: Direction): number {
  switch (direction) {
    case 'up':
      return origin.top - box.bottom;
    case 'down':
      return box.top - origin.bottom;
    case 'left':
      return origin.left - box.right;
    case 'right':
      return box.left - origin.right;
  }
}

export function boxDistance(first: Box, second: Box): number {
  return Math.hypot(centerX(first) - centerX(second), centerY(first) - centerY(second));
}

export function pickNeighbor(origin: Box, boxes: Box[], direction: Direction): number {
  const horizontal = direction === 'left' || direction === 'right';
  let bestIndex = -1;
  let bestScore = Number.POSITIVE_INFINITY;
  let bestInBeam = false;
  boxes.forEach((box, index) => {
    const gap = facingGap(origin, box, direction);
    if (gap < -1) {
      return;
    }
    const crossGap = horizontal
      ? rangeGap(origin.top, origin.bottom, box.top, box.bottom)
      : rangeGap(origin.left, origin.right, box.left, box.right);
    const crossCenter = horizontal
      ? Math.abs(centerY(origin) - centerY(box))
      : Math.abs(centerX(origin) - centerX(box));
    const inBeam = crossGap === 0;
    const score = Math.max(0, gap) + crossGap * OFF_BEAM_WEIGHT + crossCenter * 0.05;
    const better = inBeam === bestInBeam ? score < bestScore : inBeam;
    if (better) {
      bestIndex = index;
      bestScore = score;
      bestInBeam = inBeam;
    }
  });
  return bestIndex;
}
