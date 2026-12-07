import type { MaterialProcess } from '../../types';
import { MATERIAL, NORMAL } from '../constants';
import { writeRaster } from '../io';
import { assetPath } from '../outputs';
import {
  cutOut,
  encodeNormalMap,
  isBackdropFlat,
  lightnessOf,
  maskOfRaster,
  mirrorTile,
  sampleBackdrop,
  surfaceHeight,
} from '../pixel';
import type { Mask, Raster, Rect } from '../types';
import { pixelate } from './pixelate';

function swatchMask(raster: Raster): Mask {
  if (!isBackdropFlat(raster, sampleBackdrop(raster))) {
    return {
      width: raster.width,
      height: raster.height,
      data: new Uint8Array(raster.width * raster.height).fill(1),
    };
  }
  return cutOut({ ...raster, data: raster.data.slice() }, 1, true);
}

function filledSpan(counts: Float64Array, needed: number): [number, number] {
  let first = 0;
  let last = counts.length - 1;
  while (first < last && counts[first] < needed) {
    first += 1;
  }
  while (last > first && counts[last] < needed) {
    last -= 1;
  }
  return [first, last + 1];
}

function swatchArea(mask: Mask, cell: Rect): Rect {
  const columns = new Float64Array(cell.width);
  const rows = new Float64Array(cell.height);
  for (let y = 0; y < cell.height; y++) {
    for (let x = 0; x < cell.width; x++) {
      const filled = mask.data[(cell.y + y) * mask.width + cell.x + x];
      columns[x] += filled;
      rows[y] += filled;
    }
  }
  const [left, right] = filledSpan(columns, cell.height / 2);
  const [top, bottom] = filledSpan(rows, cell.width / 2);
  const side = Math.min(right - left, bottom - top) * (1 - MATERIAL.inset * 2);
  return {
    x: cell.x + (left + right - side) / 2,
    y: cell.y + (top + bottom - side) / 2,
    width: side,
    height: side,
  };
}

export async function buildMaterial(process: MaterialProcess, raster: Raster): Promise<void> {
  const mask = swatchMask(raster);
  const cellWidth = Math.floor(raster.width / process.cols);
  const cellHeight = Math.floor(raster.height / process.rows);
  for (const [index, name] of process.names.entries()) {
    const cell = {
      x: (index % process.cols) * cellWidth,
      y: Math.floor(index / process.cols) * cellHeight,
      width: cellWidth,
      height: cellHeight,
    };
    const area = swatchArea(mask, cell);
    const tile = mirrorTile(
      pixelate(raster, area, process.tileSize, process.tileSize, process.paletteSize),
    );
    const height = surfaceHeight(tile.width, tile.height, lightnessOf(tile));
    const normal = encodeNormalMap(
      height,
      maskOfRaster(tile),
      new Float32Array(tile.width * tile.height),
      NORMAL.materialStrength,
    );
    await writeRaster(assetPath('stages', process.stage, `material-${name}.png`), tile);
    await writeRaster(assetPath('stages', process.stage, `material-${name}_n.png`), normal);
  }
}
