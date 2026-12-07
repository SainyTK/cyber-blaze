import { ANCHOR } from '../constants';
import { distanceToOutside } from '../pixel';
import type { AnchorMode, Mask } from '../types';

export interface AnchorProbe {
  ruleX: number;
  ruleY: number;
  coreX: number;
  coreY: number;
}

export interface AnchorPoint {
  x: number;
  y: number;
}

function feetCentre(mask: Mask): number {
  const firstRow = Math.min(mask.height - 1, Math.floor(mask.height * (1 - ANCHOR.feetBand)));
  let left = mask.width;
  let right = -1;
  for (let y = firstRow; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++) {
      if (mask.data[y * mask.width + x] === 1) {
        left = Math.min(left, x);
        right = Math.max(right, x);
      }
    }
  }
  if (right < 0) {
    return mask.width / 2;
  }
  return (left + right + 1) / 2;
}

export function probeAnchor(mask: Mask, mode: AnchorMode): AnchorProbe {
  const distances = distanceToOutside(mask);
  let total = 0;
  let sumX = 0;
  let sumY = 0;
  for (let y = 0; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++) {
      const weight = distances[y * mask.width + x] ** ANCHOR.corePower;
      total += weight;
      sumX += (x + 0.5) * weight;
      sumY += (y + 0.5) * weight;
    }
  }
  const coreX = total > 0 ? sumX / total : mask.width / 2;
  const coreY = total > 0 ? sumY / total : mask.height / 2;
  if (mode === 'center') {
    return { ruleX: mask.width / 2, ruleY: mask.height / 2, coreX, coreY };
  }
  return { ruleX: feetCentre(mask), ruleY: mask.height, coreX, coreY };
}

function settleAxis(rule: number, core: number, typicalOffset: number): number {
  const drift = rule - core - typicalOffset;
  const allowed = Math.min(ANCHOR.feetSlack, Math.max(-ANCHOR.feetSlack, drift));
  return Math.round(core + typicalOffset + allowed);
}

export function settleAnchor(
  probe: AnchorProbe,
  reference: AnchorProbe | null,
  mode: AnchorMode,
): AnchorPoint {
  if (!reference) {
    return { x: Math.round(probe.ruleX), y: Math.round(probe.ruleY) };
  }
  const x = settleAxis(probe.ruleX, probe.coreX, reference.ruleX - reference.coreX);
  if (mode === 'feet') {
    return { x, y: probe.ruleY };
  }
  return { x, y: settleAxis(probe.ruleY, probe.coreY, reference.ruleY - reference.coreY) };
}
