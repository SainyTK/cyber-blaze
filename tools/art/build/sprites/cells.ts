import { CELLS } from '../constants';
import { type Component, createRaster, labelComponents } from '../pixel';
import type { Mask, Raster } from '../types';

export interface SheetCell {
  raster: Raster;
  bodyHeight: number;
}

export interface SheetCells {
  cells: (SheetCell | null)[];
  crossesGrid: boolean;
  joinedShapes: number;
}

interface CellExtent {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

interface Grid {
  cols: number;
  rows: number;
  cellWidth: number;
  cellHeight: number;
}

const NO_CELL = -1;

function emptyExtent(): CellExtent {
  return { minX: Number.POSITIVE_INFINITY, minY: Number.POSITIVE_INFINITY, maxX: -1, maxY: -1 };
}

function growExtent(extent: CellExtent, x: number, y: number): void {
  extent.minX = Math.min(extent.minX, x);
  extent.minY = Math.min(extent.minY, y);
  extent.maxX = Math.max(extent.maxX, x);
  extent.maxY = Math.max(extent.maxY, y);
}

function cellAt(grid: Grid, x: number, y: number): number {
  const col = Math.min(grid.cols - 1, Math.floor(x / grid.cellWidth));
  const row = Math.min(grid.rows - 1, Math.floor(y / grid.cellHeight));
  return row * grid.cols + col;
}

function countShares(labels: Int32Array, width: number, grid: Grid, shapes: number): Float64Array {
  const cellCount = grid.cols * grid.rows;
  const shares = new Float64Array(shapes * cellCount);
  for (let index = 0; index < labels.length; index++) {
    if (labels[index] === 0) {
      continue;
    }
    const x = index % width;
    const y = (index - x) / width;
    shares[(labels[index] - 1) * cellCount + cellAt(grid, x, y)] += 1;
  }
  return shares;
}

function ownersOf(component: Component, shares: Float64Array, at: number, grid: Grid): number[] {
  const cellCount = grid.cols * grid.rows;
  const holders: number[] = [];
  for (let cell = 0; cell < cellCount; cell++) {
    if (shares[at * cellCount + cell] >= component.area * CELLS.joinedShare) {
      holders.push(cell);
    }
  }
  if (holders.length > 1) {
    return holders;
  }
  return [cellAt(grid, component.sumX / component.area, component.sumY / component.area)];
}

function crossesLine(component: Component, grid: Grid): boolean {
  return (
    cellAt(grid, component.minX, component.minY) !== cellAt(grid, component.maxX, component.maxY)
  );
}

function cutCell(raster: Raster, cellOf: Int16Array, cell: number, extent: CellExtent): Raster {
  const width = extent.maxX - extent.minX + 1;
  const height = extent.maxY - extent.minY + 1;
  const cut = createRaster(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const source = (extent.minY + y) * raster.width + extent.minX + x;
      if (cellOf[source] !== cell) {
        continue;
      }
      const target = (y * width + x) * 4;
      cut.data[target] = raster.data[source * 4];
      cut.data[target + 1] = raster.data[source * 4 + 1];
      cut.data[target + 2] = raster.data[source * 4 + 2];
      cut.data[target + 3] = 255;
    }
  }
  return cut;
}

export function splitCells(raster: Raster, mask: Mask, cols: number, rows: number): SheetCells {
  const grid: Grid = {
    cols,
    rows,
    cellWidth: raster.width / cols,
    cellHeight: raster.height / rows,
  };
  const cellCount = cols * rows;
  const { labels, components } = labelComponents(mask);
  const speckArea = CELLS.speckAreaShare * grid.cellWidth * grid.cellHeight;
  const shares = countShares(labels, raster.width, grid, components.length);
  const owners = components.map((component, at) =>
    component.area < speckArea ? [] : ownersOf(component, shares, at, grid),
  );
  const largestArea = new Float64Array(cellCount);
  owners.forEach((holders, at) => {
    for (const cell of holders) {
      largestArea[cell] = Math.max(largestArea[cell], shares[at * cellCount + cell]);
    }
  });
  const cellOf = new Int16Array(labels.length).fill(NO_CELL);
  const extents = Array.from({ length: cellCount }, emptyExtent);
  const bodies = Array.from({ length: cellCount }, emptyExtent);
  for (let index = 0; index < labels.length; index++) {
    if (labels[index] === 0) {
      continue;
    }
    const at = labels[index] - 1;
    const holders = owners[at];
    if (holders.length === 0) {
      continue;
    }
    const x = index % raster.width;
    const y = (index - x) / raster.width;
    const here = cellAt(grid, x, y);
    const cell = holders.includes(here) ? here : holders[0];
    cellOf[index] = cell;
    growExtent(extents[cell], x, y);
    if (shares[at * cellCount + cell] >= largestArea[cell] * CELLS.bodyAreaShare) {
      growExtent(bodies[cell], x, y);
    }
  }
  const cells = extents.map((extent, cell) => {
    if (extent.maxX < 0) {
      return null;
    }
    return {
      raster: cutCell(raster, cellOf, cell, extent),
      bodyHeight: bodies[cell].maxY - bodies[cell].minY + 1,
    };
  });
  return {
    cells,
    crossesGrid: components.some(
      (component, at) => owners[at].length > 0 && crossesLine(component, grid),
    ),
    joinedShapes: owners.filter((holders) => holders.length > 1).length,
  };
}
