import { LANE_SAMPLE_STEP, LANE_SHARE_DISTANCE, LANE_SHARE_LENGTH } from '../constants';
import { errorIssue, pixel } from '../issues';
import type { LaneSample } from '../lane-samples';
import { sampleLane } from '../lane-samples';
import type { Issue, StageContext } from '../types';

const CHECK = 'lane overlap';

function sharedSamples(first: LaneSample[], second: LaneSample[]): LaneSample[] {
  const limit = LANE_SHARE_DISTANCE * LANE_SHARE_DISTANCE;
  return first.filter((sample) =>
    second.some((other) => {
      const dx = other.x - sample.x;
      const dy = other.y - sample.y;
      return dx * dx + dy * dy < limit;
    }),
  );
}

export function checkLaneOverlap(context: StageContext): Issue[] {
  const issues: Issue[] = [];
  const lanes = context.runtime.lanes;
  const samples = lanes.map((path) =>
    sampleLane(path, LANE_SAMPLE_STEP).filter(
      (sample) => sample.x >= 0 && sample.x <= context.width,
    ),
  );
  for (let first = 0; first < lanes.length; first += 1) {
    for (let second = first + 1; second < lanes.length; second += 1) {
      if (lanes[first].kind !== lanes[second].kind) {
        continue;
      }
      const shared = sharedSamples(samples[first], samples[second]);
      const sharedLength = shared.length * LANE_SAMPLE_STEP;
      if (sharedLength > LANE_SHARE_LENGTH) {
        const where = shared[Math.floor(shared.length / 2)];
        issues.push(
          errorIssue(
            CHECK,
            `${lanes[first].kind} lanes ${first} and ${second} run within ${LANE_SHARE_DISTANCE} px of each other for about ${sharedLength} px near ${pixel(where.x, where.y)}`,
          ),
        );
      }
    }
  }
  return issues;
}
