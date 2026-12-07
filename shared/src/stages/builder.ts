import type { EnemyKind } from '../constants/enemies';
import { TILE_SIZE } from '../constants/game';
import type { LaneLink, LanePointDef, SocketDef, SocketMount, SpawnGroupDef } from '../types/stage';

export type TileGrid = string[][];

export function createGrid(columns: number, rows: number): TileGrid {
  return Array.from({ length: rows }, () => Array.from({ length: columns }, () => '.'));
}

export function fill(
  grid: TileGrid,
  column: number,
  row: number,
  width: number,
  height: number,
  glyph: string,
): void {
  for (let y = row; y < row + height; y += 1) {
    for (let x = column; x < column + width; x += 1) {
      if (grid[y] && x >= 0 && x < grid[y].length) {
        grid[y][x] = glyph;
      }
    }
  }
}

export function gridRows(grid: TileGrid): string[] {
  return grid.map((row) => row.join(''));
}

export function tiles(count: number): number {
  return count * TILE_SIZE;
}

export function point(x: number, y: number, link?: LaneLink): LanePointDef {
  return link ? { x, y, link } : { x, y };
}

export function socket(x: number, y: number, mount: SocketMount, lane: number): SocketDef {
  return { x, y, mount, lane };
}

export function group(
  kind: EnemyKind,
  count: number,
  lane: number,
  startSeconds: number,
  gapSeconds: number,
): SpawnGroupDef {
  return { kind, count, lane, startSeconds, gapSeconds };
}
