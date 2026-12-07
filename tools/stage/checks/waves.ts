import { STAGE_BOSSES } from '@shared/constants';
import { laneKindFor } from '@shared/sim';
import type { WaveDef } from '@shared/types';
import { WAVE_DIP_FACTOR, WAVE_LIMIT } from '../constants';
import { errorIssue, warningIssue } from '../issues';
import type { Issue, StageContext } from '../types';

const CHECK = 'waves';

function enemyCount(wave: WaveDef): number {
  return wave.groups.reduce((total, group) => total + group.count, 0);
}

function mean(values: number[]): number {
  return values.reduce((total, value) => total + value, 0) / Math.max(1, values.length);
}

function checkGroups(context: StageContext): Issue[] {
  const issues: Issue[] = [];
  const lanes = context.def.lanes;
  const used = new Set<number>();
  context.def.waves.forEach((wave, waveIndex) => {
    wave.groups.forEach((group, groupIndex) => {
      const label = `wave ${waveIndex + 1} group ${groupIndex} (${group.kind})`;
      const lane = lanes[group.lane];
      if (!lane) {
        issues.push(errorIssue(CHECK, `${label} names lane ${group.lane}, which does not exist`));
        return;
      }
      used.add(group.lane);
      if (laneKindFor(group.kind) !== lane.kind) {
        issues.push(
          errorIssue(
            CHECK,
            `${label} is on ${lane.kind} lane ${group.lane}, needs a ${laneKindFor(group.kind)} lane`,
          ),
        );
      }
      if (group.count < 1 || group.gapSeconds <= 0 || group.startSeconds < 0) {
        issues.push(errorIssue(CHECK, `${label} has an invalid count, gap or start`));
      }
    });
  });
  lanes.forEach((lane, index) => {
    if (!used.has(index)) {
      issues.push(errorIssue(CHECK, `${lane.kind} lane ${index} is not used by any wave`));
    }
  });
  return issues;
}

function checkBosses(context: StageContext): Issue[] {
  const issues: Issue[] = [];
  const waves = context.def.waves;
  const bosses = STAGE_BOSSES[context.def.id];
  const lastWave = waves[waves.length - 1];
  const earlier = waves.slice(0, -1);
  const midWaves = earlier.filter((wave) => wave.boss === bosses.mid);
  if (midWaves.length !== 1) {
    issues.push(
      errorIssue(
        CHECK,
        `${midWaves.length} earlier waves carry the mid-boss ${bosses.mid}, expected exactly 1`,
      ),
    );
  }
  if (!lastWave || lastWave.boss !== bosses.boss) {
    issues.push(errorIssue(CHECK, `the last wave does not carry the stage boss ${bosses.boss}`));
  }
  earlier.forEach((wave, index) => {
    if (wave.boss && wave.boss !== bosses.mid) {
      issues.push(errorIssue(CHECK, `wave ${index + 1} carries the unexpected boss ${wave.boss}`));
    }
  });
  return issues;
}

function checkGrowth(context: StageContext): Issue[] {
  const issues: Issue[] = [];
  const counts = context.def.waves.map(enemyCount);
  const half = Math.floor(counts.length / 2);
  if (mean(counts.slice(half)) <= mean(counts.slice(0, half))) {
    issues.push(errorIssue(CHECK, `enemy counts do not rise over the stage: ${counts.join(', ')}`));
  }
  if (counts[counts.length - 1] <= counts[0]) {
    issues.push(errorIssue(CHECK, 'the last wave is not larger than the first'));
  }
  for (let index = 1; index < counts.length; index += 1) {
    if (counts[index] < counts[index - 1] * WAVE_DIP_FACTOR) {
      issues.push(
        warningIssue(
          CHECK,
          `wave ${index + 1} has ${counts[index]} enemies after ${counts[index - 1]} in wave ${index}`,
        ),
      );
    }
  }
  return issues;
}

export function checkWaves(context: StageContext): Issue[] {
  const issues: Issue[] = [];
  const count = context.def.waves.length;
  if (count < WAVE_LIMIT.min || count > WAVE_LIMIT.max) {
    issues.push(
      errorIssue(CHECK, `${count} waves, expected ${WAVE_LIMIT.min} to ${WAVE_LIMIT.max}`),
    );
  }
  if (count === 0) {
    return issues;
  }
  return [...issues, ...checkGroups(context), ...checkBosses(context), ...checkGrowth(context)];
}
