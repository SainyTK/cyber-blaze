import { ENEMIES } from '@shared/constants';
import { MAP_GLYPH, MAP_LANE_GLYPHS } from './constants';
import type { StageContext } from './types';

export function renderMapLegend(context: StageContext): string[] {
  const lanes = context.runtime.lanes.map((path, index) => {
    const seconds = (path.length / ENEMIES.dreg.speed).toFixed(0);
    const sockets = context.def.sockets.filter((socket) => socket.lane === index).length;
    return `  ${MAP_LANE_GLYPHS[index] ?? '?'} lane ${index}: ${path.kind}, ${path.length.toFixed(0)} px (${seconds} s at Dreg speed), ${sockets} sockets`;
  });
  return [
    'Tiles: . empty   # solid   = one-way platform   : background wall',
    `Sockets: ${MAP_GLYPH.socketFloor} floor   ${MAP_GLYPH.socketCeiling} ceiling   ${MAP_GLYPH.socketWallLeft} wallLeft   ${MAP_GLYPH.socketWallRight} wallRight`,
    `Marks: ${MAP_GLYPH.core} core   ${MAP_GLYPH.heroSpawn} hero spawn   ${MAP_GLYPH.bossAnchor} boss anchor   ${MAP_GLYPH.midBossAnchor} mid-boss anchor   ${MAP_GLYPH.prop} prop`,
    'Lanes:',
    ...lanes,
  ];
}
