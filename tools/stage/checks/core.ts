import { TILE_SIZE } from '@shared/constants';
import { CORE_HALF_WIDTH, CORE_HEADROOM } from '../constants';
import { errorIssue, pixel } from '../issues';
import { solidAtPixel, surfaceInRect } from '../tiles';
import type { Issue, StageContext } from '../types';

const CHECK = 'core';

export function checkCore(context: StageContext): Issue[] {
  const issues: Issue[] = [];
  const core = context.def.core;
  const label = `core at ${pixel(core.x, core.y)}`;
  const grounded =
    core.y % TILE_SIZE === 0 &&
    solidAtPixel(context, core.x - CORE_HALF_WIDTH, core.y) &&
    solidAtPixel(context, core.x + CORE_HALF_WIDTH - 1, core.y);
  if (!grounded) {
    issues.push(errorIssue(CHECK, `${label} does not stand on solid ground`));
  }
  const headroom = {
    left: core.x - CORE_HALF_WIDTH,
    top: core.y - CORE_HEADROOM,
    right: core.x + CORE_HALF_WIDTH,
    bottom: core.y,
  };
  if (surfaceInRect(context, headroom)) {
    issues.push(
      errorIssue(CHECK, `${label} has less than ${CORE_HEADROOM} px of free space above`),
    );
  }
  return issues;
}
