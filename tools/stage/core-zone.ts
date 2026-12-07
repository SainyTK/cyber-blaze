import { CORE_REACH } from './constants';
import type { StageContext } from './types';

export function atCore(context: StageContext, x: number, y: number): boolean {
  const core = context.def.core;
  return (
    Math.abs(x - core.x) <= CORE_REACH.horizontal && y >= core.y - CORE_REACH.above && y <= core.y
  );
}
