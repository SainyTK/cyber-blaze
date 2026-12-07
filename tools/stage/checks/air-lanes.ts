import { AIR_CLEARANCE, LANE_SAMPLE_STEP } from '../constants';
import { errorIssue, pixel } from '../issues';
import { sampleSegment } from '../lane-samples';
import { distanceToSolid, insideStage } from '../tiles';
import type { Issue, StageContext } from '../types';

const CHECK = 'air lanes';

export function checkAirLanes(context: StageContext): Issue[] {
  const issues: Issue[] = [];
  context.runtime.lanes.forEach((path, laneIndex) => {
    if (path.kind !== 'air') {
      return;
    }
    path.segments.forEach((segment, segmentIndex) => {
      const label = `lane ${laneIndex} segment ${segmentIndex}`;
      if (segment.link !== 'fly') {
        issues.push(errorIssue(CHECK, `${label} uses ${segment.link} on an air lane`));
        return;
      }
      const tight = sampleSegment(path, segment, LANE_SAMPLE_STEP).find(
        (sample) =>
          insideStage(context, sample.x) &&
          distanceToSolid(context, sample.x, sample.y, AIR_CLEARANCE) < AIR_CLEARANCE,
      );
      if (tight) {
        issues.push(
          errorIssue(
            CHECK,
            `${label} passes within ${AIR_CLEARANCE} px of a solid tile at ${pixel(tight.x, tight.y)}`,
          ),
        );
      }
    });
  });
  return issues;
}
