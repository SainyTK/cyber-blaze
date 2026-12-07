import { TILE_SIZE } from '@shared/constants';
import { REACH } from './constants';
import { glyphAt, insideHeroBounds, solidTile, surfaceTile, tileColumn } from './tiles';
import type { StageContext, TileCell } from './types';

export interface HeroReach {
  cells: TileCell[];
  canStandAt: (column: number, row: number) => boolean;
}

interface ReachNode extends TileCell {
  gripping: boolean;
}

const SIDES = [-1, 1] as const;

export function columnOpenToHeroes(context: StageContext, column: number): boolean {
  return insideHeroBounds(context, column * TILE_SIZE + TILE_SIZE / 2);
}

function bodyFits(context: StageContext, column: number, row: number): boolean {
  if (!columnOpenToHeroes(context, column) || row >= context.rows) {
    return false;
  }
  for (let offset = 0; offset < REACH.bodyTiles; offset += 1) {
    if (solidTile(context, column, row - offset)) {
      return false;
    }
  }
  return true;
}

function gripsWall(context: StageContext, column: number, row: number): boolean {
  return SIDES.some(
    (side) => solidTile(context, column + side, row) && solidTile(context, column + side, row - 1),
  );
}

export function floodHeroReach(context: StageContext): HeroReach {
  const standing = new Set<number>();
  const gripping = new Set<number>();
  const cells: TileCell[] = [];
  const queue: ReachNode[] = [];
  const keyOf = (column: number, row: number): number => row * context.columns + column;

  const visitStanding = (column: number, row: number): void => {
    const key = keyOf(column, row);
    if (!standing.has(key)) {
      standing.add(key);
      cells.push({ column, row });
      queue.push({ column, row, gripping: false });
    }
  };

  const visitGrip = (column: number, row: number): void => {
    const key = keyOf(column, row);
    if (!gripping.has(key)) {
      gripping.add(key);
      queue.push({ column, row, gripping: true });
    }
  };

  const fall = (column: number, startRow: number): void => {
    for (let row = startRow; bodyFits(context, column, row); row += 1) {
      if (gripsWall(context, column, row)) {
        visitGrip(column, row);
      }
      if (surfaceTile(context, column, row + 1)) {
        visitStanding(column, row);
        return;
      }
    }
  };

  const launch = (column: number, row: number, maxRise: number): void => {
    for (let rise = 0; rise <= maxRise; rise += 1) {
      const level = row - rise;
      if (!bodyFits(context, column, level)) {
        return;
      }
      for (const side of SIDES) {
        for (let span = 0; span <= REACH.jumpSpan; span += 1) {
          const target = column + side * span;
          if (!bodyFits(context, target, level)) {
            break;
          }
          fall(target, level);
        }
      }
    }
  };

  for (const spawn of context.def.heroSpawns) {
    fall(tileColumn(spawn.x), Math.floor(spawn.y / TILE_SIZE) - 1);
  }
  while (queue.length > 0) {
    const node = queue.pop() as ReachNode;
    launch(node.column, node.row, node.gripping ? REACH.wallKickRise : REACH.jumpRise);
    if (!node.gripping && glyphAt(context, node.column, node.row + 1) === '=') {
      fall(node.column, node.row + 1);
    }
  }
  return {
    cells,
    canStandAt: (column, row) => standing.has(keyOf(column, row)),
  };
}
