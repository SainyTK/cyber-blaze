import { clampFraction } from './format';

export interface BossLayerFill {
  activeLayer: number;
  activeFraction: number;
}

export function bossLayerFill(hp: number, maxHp: number, layerCount: number): BossLayerFill {
  const layers = Math.max(1, Math.floor(layerCount));
  const scaled = clampFraction(maxHp > 0 ? hp / maxHp : 0) * layers;
  if (scaled <= 0) {
    return { activeLayer: 0, activeFraction: 0 };
  }
  const activeLayer = Math.min(layers - 1, Math.ceil(scaled) - 1);
  return { activeLayer, activeFraction: scaled - activeLayer };
}
