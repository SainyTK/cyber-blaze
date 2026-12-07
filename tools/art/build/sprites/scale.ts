import type { SheetCell } from './cells';
import type { LoadedSheet } from './sheet';

export function referenceSheet(setName: string, sheets: LoadedSheet[]): LoadedSheet | null {
  const candidates = sheets.filter((sheet) => sheet.job.process.type === 'sheet');
  if (candidates.length === 0) {
    return null;
  }
  const marked = candidates.find(
    (sheet) => sheet.job.process.type === 'sheet' && sheet.job.process.scaleReference,
  );
  if (!marked && candidates.length > 1) {
    console.warn(`${setName}: scale reference sheet is missing, using ${candidates[0].job.id}`);
  }
  return marked ?? candidates[0];
}

export function bodyScale(reference: LoadedSheet | null): number {
  if (reference?.job.process.type !== 'sheet') {
    return 1;
  }
  const standing = reference.cells.find((cell) => cell !== null);
  if (!standing) {
    return 1;
  }
  const { bodyHeight, headroom = 0 } = reference.job.process;
  return bodyHeight / (standing.bodyHeight * (1 - headroom));
}

function pieceHeight(sheet: LoadedSheet, index: number): number | undefined {
  const { process } = sheet.job;
  if (process.type !== 'props') {
    return undefined;
  }
  if (process.heights.length === process.names.length) {
    return process.heights[index];
  }
  const named = process.names.slice(0, index).filter((name) => name !== null).length;
  return process.heights[named];
}

export function cellScale(
  sheet: LoadedSheet,
  index: number,
  cell: SheetCell,
  body: number,
): number {
  const { process } = sheet.job;
  if (process.type === 'sheet') {
    return body * (process.scaleAdjust ?? 1) * (process.cellAdjust?.[index] ?? 1);
  }
  const height = pieceHeight(sheet, index);
  if (height === undefined) {
    console.warn(`${sheet.job.id}: cell ${index + 1} has no height, kept at body scale`);
    return body;
  }
  return height / cell.raster.height;
}
