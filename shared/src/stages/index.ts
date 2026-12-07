import type { StageDef, StageId } from '../types/stage';
import { DEEPWELL } from './deepwell';
import { KILN } from './kiln';
import { MERIDIAN } from './meridian';
import { SKYHOOK } from './skyhook';
import { TERN } from './tern';
import { VERDIGRIS } from './verdigris';

export const STAGES: StageDef[] = [MERIDIAN, TERN, DEEPWELL, SKYHOOK, VERDIGRIS, KILN];

export function stageById(id: StageId): StageDef {
  const stage = STAGES.find((candidate) => candidate.id === id);
  if (!stage) {
    throw new Error(`Unknown stage: ${id}`);
  }
  return stage;
}
