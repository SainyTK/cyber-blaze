import { rawPath } from '../../paths';
import type { PropsProcess, SheetProcess } from '../../types';
import { fileExists, readRaster } from '../io';
import { cutOut } from '../pixel';
import { type SheetCell, splitCells } from './cells';

export type SpriteProcess = SheetProcess | PropsProcess;

export interface SpriteJob {
  id: string;
  process: SpriteProcess;
}

export interface LoadedSheet {
  job: SpriteJob;
  cells: (SheetCell | null)[];
}

export function cellNames(process: SpriteProcess): (string | null)[] {
  return process.type === 'sheet' ? process.cells : process.names;
}

export async function loadSheet(job: SpriteJob): Promise<LoadedSheet | null> {
  const path = rawPath(job.id);
  if (!(await fileExists(path))) {
    console.warn(`skipped ${job.id}: raw image is missing`);
    return null;
  }
  const raster = await readRaster(path);
  const mask = cutOut(raster, job.process.keyTolerance ?? 1, true);
  const split = splitCells(raster, mask, job.process.cols, job.process.rows);
  if (split.joinedShapes > 0) {
    console.warn(
      `${job.id}: ${split.joinedShapes} shape(s) span two cells and were cut at the grid line`,
    );
  } else if (split.crossesGrid) {
    console.info(`${job.id}: content crosses grid lines, cells assigned by shape centroid`);
  }
  cellNames(job.process).forEach((name, index) => {
    if (name !== null && !split.cells[index]) {
      console.warn(`${job.id}: cell ${index + 1} (${name}) is empty`);
    }
  });
  return { job, cells: split.cells };
}
