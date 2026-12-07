import { TILE_SIZE } from '@shared/constants';
import type { LanePath, LaneSegment } from '@shared/sim';
import { LANE_HEADROOM_TILES } from '../constants';
import { atCore } from '../core-zone';
import { errorIssue, pixel } from '../issues';
import { firstSolidOnCurve } from '../lane-curve';
import { formatRanges } from '../ranges';
import { emptyAbove, insideStage, standsOnSurface, surfaceTile } from '../tiles';
import type { Issue, StageContext } from '../types';
import { walkColumns } from '../walk-columns';

const CHECK = 'ground lanes';

function checkWalk(context: StageContext, segment: LaneSegment, label: string): Issue[] {
  if (segment.y0 !== segment.y1) {
    return [errorIssue(CHECK, `${label} walk is not horizontal`)];
  }
  if (segment.y0 % TILE_SIZE !== 0) {
    return [errorIssue(CHECK, `${label} walk at y=${segment.y0} is not on a tile top`)];
  }
  const row = segment.y0 / TILE_SIZE;
  const columns = walkColumns(context, segment);
  const floating = columns.filter((column) => !surfaceTile(context, column, row));
  const cramped = columns.filter(
    (column) =>
      surfaceTile(context, column, row) && !emptyAbove(context, column, row, LANE_HEADROOM_TILES),
  );
  const issues: Issue[] = [];
  if (floating.length > 0) {
    issues.push(
      errorIssue(
        CHECK,
        `${label} walk at y=${segment.y0} has no surface under columns ${formatRanges(floating)}`,
      ),
    );
  }
  if (cramped.length > 0) {
    issues.push(
      errorIssue(
        CHECK,
        `${label} walk at y=${segment.y0} lacks ${LANE_HEADROOM_TILES * TILE_SIZE} px of headroom at columns ${formatRanges(cramped)}`,
      ),
    );
  }
  return issues;
}

function checkLeap(
  context: StageContext,
  path: LanePath,
  segment: LaneSegment,
  label: string,
): Issue[] {
  const issues: Issue[] = [];
  const startOutside = !insideStage(context, segment.x0);
  if (!startOutside && !standsOnSurface(context, segment.x0, segment.y0)) {
    issues.push(
      errorIssue(
        CHECK,
        `${label} ${segment.link} starts off a surface at ${pixel(segment.x0, segment.y0)}`,
      ),
    );
  }
  const endOutside = !insideStage(context, segment.x1);
  const landed =
    standsOnSurface(context, segment.x1, segment.y1) || atCore(context, segment.x1, segment.y1);
  if (!endOutside && !landed) {
    issues.push(
      errorIssue(
        CHECK,
        `${label} ${segment.link} ends off a surface at ${pixel(segment.x1, segment.y1)}`,
      ),
    );
  }
  const blocked = firstSolidOnCurve(context, path, segment);
  if (blocked) {
    issues.push(
      errorIssue(
        CHECK,
        `${label} ${segment.link} passes through solid tiles at ${pixel(blocked.x, blocked.y)}`,
      ),
    );
  }
  return issues;
}

export function checkGroundLanes(context: StageContext): Issue[] {
  const issues: Issue[] = [];
  context.runtime.lanes.forEach((path, laneIndex) => {
    if (path.kind !== 'ground') {
      return;
    }
    path.segments.forEach((segment, segmentIndex) => {
      const label = `lane ${laneIndex} segment ${segmentIndex}`;
      if (segment.link === 'walk') {
        issues.push(...checkWalk(context, segment, label));
      } else if (segment.link === 'hop' || segment.link === 'drop') {
        issues.push(...checkLeap(context, path, segment, label));
      } else {
        issues.push(errorIssue(CHECK, `${label} uses ${segment.link} on a ground lane`));
      }
    });
  });
  return issues;
}
