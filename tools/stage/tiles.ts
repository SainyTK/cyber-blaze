import { STAGE_EDGE_MARGIN, TILE_SIZE } from '@shared/constants';
import type { StageContext } from './types';

export function glyphAt(context: StageContext, column: number, row: number): string {
  if (row < 0 || row >= context.rows || column < 0 || column >= context.columns) {
    return '.';
  }
  return context.def.rows[row][column] ?? '.';
}

export function solidTile(context: StageContext, column: number, row: number): boolean {
  return glyphAt(context, column, row) === '#';
}

export function surfaceTile(context: StageContext, column: number, row: number): boolean {
  const glyph = glyphAt(context, column, row);
  return glyph === '#' || glyph === '=';
}

export function emptyTile(context: StageContext, column: number, row: number): boolean {
  return !surfaceTile(context, column, row);
}

export function tileColumn(x: number): number {
  return Math.floor(x / TILE_SIZE);
}

export function tileRow(y: number): number {
  return Math.floor(y / TILE_SIZE);
}

export function solidAtPixel(context: StageContext, x: number, y: number): boolean {
  return solidTile(context, tileColumn(x), tileRow(y));
}

export function emptyAtPixel(context: StageContext, x: number, y: number): boolean {
  return emptyTile(context, tileColumn(x), tileRow(y));
}

export function insideStage(context: StageContext, x: number): boolean {
  return x >= 0 && x < context.width;
}

export function insideHeroBounds(context: StageContext, x: number): boolean {
  return x >= STAGE_EDGE_MARGIN && x <= context.width - STAGE_EDGE_MARGIN;
}

export function emptyAbove(
  context: StageContext,
  column: number,
  row: number,
  tiles: number,
): boolean {
  for (let offset = 1; offset <= tiles; offset += 1) {
    if (!emptyTile(context, column, row - offset)) {
      return false;
    }
  }
  return true;
}

export function standsOnSurface(context: StageContext, x: number, y: number): boolean {
  if (y % TILE_SIZE !== 0) {
    return false;
  }
  const row = y / TILE_SIZE;
  const columns = [tileColumn(x), tileColumn(x - 1)];
  return columns.some(
    (column) => surfaceTile(context, column, row) && !solidTile(context, column, row - 1),
  );
}

export interface PixelRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function anyTileInRect(
  context: StageContext,
  rect: PixelRect,
  matches: (context: StageContext, column: number, row: number) => boolean,
): boolean {
  const lastColumn = tileColumn(rect.right - 0.01);
  const lastRow = tileRow(rect.bottom - 0.01);
  for (let row = tileRow(rect.top); row <= lastRow; row += 1) {
    for (let column = tileColumn(rect.left); column <= lastColumn; column += 1) {
      if (matches(context, column, row)) {
        return true;
      }
    }
  }
  return false;
}

export function solidInRect(context: StageContext, rect: PixelRect): boolean {
  return anyTileInRect(context, rect, solidTile);
}

export function surfaceInRect(context: StageContext, rect: PixelRect): boolean {
  return anyTileInRect(context, rect, surfaceTile);
}

export function distanceToSolid(
  context: StageContext,
  x: number,
  y: number,
  limit: number,
): number {
  let nearest = Number.POSITIVE_INFINITY;
  const reach = Math.ceil(limit / TILE_SIZE);
  const column = tileColumn(x);
  const row = tileRow(y);
  for (let dy = -reach; dy <= reach; dy += 1) {
    for (let dx = -reach; dx <= reach; dx += 1) {
      if (!solidTile(context, column + dx, row + dy)) {
        continue;
      }
      const left = (column + dx) * TILE_SIZE;
      const top = (row + dy) * TILE_SIZE;
      const gapX = Math.max(left - x, 0, x - (left + TILE_SIZE));
      const gapY = Math.max(top - y, 0, y - (top + TILE_SIZE));
      nearest = Math.min(nearest, Math.hypot(gapX, gapY));
    }
  }
  return nearest;
}
