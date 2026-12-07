import { TILE_SIZE } from '@shared/constants';
import { createStageRuntime } from '@shared/sim';
import type { StageDef } from '@shared/types';
import { propNamesFor } from './prop-names';
import type { StageContext } from './types';

export function createStageContext(def: StageDef): StageContext {
  const runtime = createStageRuntime(def);
  return {
    def,
    runtime,
    columns: runtime.columns,
    rows: runtime.rows,
    width: runtime.columns * TILE_SIZE,
    height: runtime.rows * TILE_SIZE,
    propNames: propNamesFor(def.id),
  };
}
