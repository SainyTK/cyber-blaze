import { ENEMIES } from '@shared/constants';
import { LANE_MIN_SEGMENT, SLOWEST_ENTRY_SECONDS } from '../constants';
import { atCore } from '../core-zone';
import { errorIssue, pixel } from '../issues';
import type { Issue, StageContext } from '../types';

const CHECK = 'lane shape';

export function checkLaneShape(context: StageContext): Issue[] {
  const issues: Issue[] = [];
  context.def.lanes.forEach((lane, laneIndex) => {
    const label = `lane ${laneIndex} (${lane.kind})`;
    if (lane.points.length < 2) {
      issues.push(errorIssue(CHECK, `${label} has fewer than two points`));
      return;
    }
    const entry = lane.points[0];
    const end = lane.points[lane.points.length - 1];
    if (entry.x >= 0 && entry.x <= context.width && entry.y >= 0) {
      issues.push(
        errorIssue(CHECK, `${label} enters inside the stage at ${pixel(entry.x, entry.y)}`),
      );
    }
    if (!atCore(context, end.x, end.y)) {
      issues.push(errorIssue(CHECK, `${label} ends away from the core at ${pixel(end.x, end.y)}`));
    }
    for (let index = 0; index < lane.points.length - 1; index += 1) {
      const from = lane.points[index];
      const to = lane.points[index + 1];
      const length = Math.hypot(to.x - from.x, to.y - from.y);
      if (length < LANE_MIN_SEGMENT) {
        issues.push(
          errorIssue(
            CHECK,
            `${label} segment ${index} is ${length.toFixed(0)} px long, the minimum is ${LANE_MIN_SEGMENT}`,
          ),
        );
      }
    }
    const walkSeconds = context.runtime.lanes[laneIndex].length / ENEMIES.dreg.speed;
    if (lane.kind === 'ground' && walkSeconds < SLOWEST_ENTRY_SECONDS) {
      issues.push(
        errorIssue(
          CHECK,
          `${label} takes a Dreg ${walkSeconds.toFixed(1)} s, the minimum is ${SLOWEST_ENTRY_SECONDS} s`,
        ),
      );
    }
  });
  return issues;
}
