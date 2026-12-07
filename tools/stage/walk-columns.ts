import { TILE_SIZE } from '@shared/constants';
import type { LaneSegment } from '@shared/sim';
import { tileColumn } from './tiles';
import type { StageContext } from './types';

export function walkColumns(context: StageContext, segment: LaneSegment): number[] {
  const left = Math.min(segment.x0, segment.x1);
  const right = Math.max(segment.x0, segment.x1);
  const first = Math.max(0, tileColumn(left));
  const last = Math.min(context.columns - 1, Math.ceil(right / TILE_SIZE) - 1);
  const columns: number[] = [];
  for (let column = first; column <= last; column += 1) {
    columns.push(column);
  }
  return columns;
}
