import type { LaneSegment } from '@shared/sim';
import { CRAWL_END_INSET, CRAWL_PROBE, LANE_SAMPLE_STEP } from '../constants';
import { errorIssue, pixel } from '../issues';
import { firstSolidOnCurve } from '../lane-curve';
import { insideStage, solidAtPixel } from '../tiles';
import type { Issue, StageContext } from '../types';

const CHECK = 'crawl lanes';

function firstLooseCrawlPoint(
  context: StageContext,
  segment: LaneSegment,
): { x: number; y: number } | null {
  const dx = segment.x1 - segment.x0;
  const dy = segment.y1 - segment.y0;
  const length = Math.hypot(dx, dy);
  const sideX = dy === 0 ? 0 : CRAWL_PROBE;
  const sideY = dy === 0 ? CRAWL_PROBE : 0;
  for (let along = CRAWL_END_INSET; along <= length - CRAWL_END_INSET; along += LANE_SAMPLE_STEP) {
    const x = segment.x0 + (dx / length) * along;
    const y = segment.y0 + (dy / length) * along;
    if (!insideStage(context, x)) {
      continue;
    }
    const before = solidAtPixel(context, x - sideX, y - sideY);
    const after = solidAtPixel(context, x + sideX, y + sideY);
    if (before === after) {
      return { x, y };
    }
  }
  return null;
}

function checkCrawl(context: StageContext, segment: LaneSegment, label: string): Issue[] {
  if (segment.x0 !== segment.x1 && segment.y0 !== segment.y1) {
    return [errorIssue(CHECK, `${label} crawl is not axis-aligned`)];
  }
  const loose = firstLooseCrawlPoint(context, segment);
  if (loose) {
    return [
      errorIssue(
        CHECK,
        `${label} crawl does not hug a solid surface on exactly one side at ${pixel(loose.x, loose.y)}`,
      ),
    ];
  }
  return [];
}

export function checkCrawlLanes(context: StageContext): Issue[] {
  const issues: Issue[] = [];
  context.runtime.lanes.forEach((path, laneIndex) => {
    if (path.kind !== 'crawl') {
      return;
    }
    path.segments.forEach((segment, segmentIndex) => {
      const label = `lane ${laneIndex} segment ${segmentIndex}`;
      if (segment.link === 'crawl') {
        issues.push(...checkCrawl(context, segment, label));
        return;
      }
      if (segment.link !== 'hop' && segment.link !== 'drop') {
        issues.push(errorIssue(CHECK, `${label} uses ${segment.link} on a crawl lane`));
        return;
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
    });
  });
  return issues;
}
