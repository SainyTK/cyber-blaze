import type { LanePath, LanePosition, LaneSegment } from '@shared/sim';
import { lanePosition } from '@shared/sim';

export interface LaneSample {
  x: number;
  y: number;
  normalX: number;
  normalY: number;
  distance: number;
}

const SEGMENT_END_INSET = 0.0001;

export function sampleSegment(path: LanePath, segment: LaneSegment, step: number): LaneSample[] {
  const samples: LaneSample[] = [];
  const count = Math.max(1, Math.ceil(segment.length / step));
  const scratch: LanePosition = { x: 0, y: 0, dirX: 1, dirY: 0, angle: 0, link: 'walk' };
  for (let index = 0; index <= count; index += 1) {
    const along = Math.min((segment.length * index) / count, segment.length - SEGMENT_END_INSET);
    const distance = segment.start + along;
    lanePosition(path, distance, scratch);
    samples.push({
      x: scratch.x,
      y: scratch.y,
      normalX: segment.normalX,
      normalY: segment.normalY,
      distance,
    });
  }
  return samples;
}

export function sampleLane(path: LanePath, step: number): LaneSample[] {
  return path.segments.flatMap((segment) => sampleSegment(path, segment, step));
}
