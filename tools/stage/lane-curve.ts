import type { LanePath, LaneSegment } from '@shared/sim';
import { LANE_SAMPLE_STEP } from './constants';
import type { LaneSample } from './lane-samples';
import { sampleSegment } from './lane-samples';
import { insideStage, solidAtPixel } from './tiles';
import type { StageContext } from './types';

const SURFACE_SKIN = 1;

export function firstSolidOnCurve(
  context: StageContext,
  path: LanePath,
  segment: LaneSegment,
): LaneSample | null {
  for (const sample of sampleSegment(path, segment, LANE_SAMPLE_STEP)) {
    const buried =
      solidAtPixel(context, sample.x, sample.y) &&
      solidAtPixel(context, sample.x, sample.y - SURFACE_SKIN);
    if (insideStage(context, sample.x) && buried) {
      return sample;
    }
  }
  return null;
}
