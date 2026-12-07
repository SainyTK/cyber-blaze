import { ENEMIES } from '@shared/constants';
import { BOSS_PAR_SECONDS } from './constants';
import type { StageContext } from './types';

export function estimateParSeconds(context: StageContext): number {
  const groundLengths = context.runtime.lanes
    .filter((path) => path.kind === 'ground')
    .map((path) => path.length);
  const marchSeconds = Math.min(...groundLengths) / ENEMIES.dreg.speed;
  const spawnSeconds = context.def.waves.reduce((total, wave) => {
    const lastSpawn = wave.groups.map(
      (group) => group.startSeconds + (group.count - 1) * group.gapSeconds,
    );
    return total + Math.max(0, ...lastSpawn);
  }, 0);
  return Math.round(spawnSeconds + context.def.waves.length * marchSeconds + BOSS_PAR_SECONDS);
}
