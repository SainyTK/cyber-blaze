import { STAGES } from '@shared/stages';
import type { StageDef } from '@shared/types';
import { runStageChecks } from './checks';
import { createStageContext } from './context';
import { renderMapLegend } from './legend';
import { renderStageMap } from './map';
import { estimateParSeconds } from './par-estimate';

function reportStage(def: StageDef): number {
  const context = createStageContext(def);
  const issues = runStageChecks(context);
  const errors = issues.filter((issue) => issue.level === 'error');
  const warnings = issues.filter((issue) => issue.level === 'warning');
  const waveSizes = def.waves.map((wave) =>
    wave.groups.reduce((total, group) => total + group.count, 0),
  );
  console.info(
    `\n=== ${def.id} (index ${def.index}): ${def.name}, ${context.columns} by ${context.rows} tiles ===`,
  );
  console.info(renderStageMap(context).join('\n'));
  console.info(renderMapLegend(context).join('\n'));
  console.info(
    `Sockets: ${def.sockets.length}   Waves: ${def.waves.length} (${waveSizes.join(', ')})   Props: ${def.props.length}   Lights: ${def.lights.length}   Par: ${def.parTimeSeconds} s (estimate ${estimateParSeconds(context)} s)`,
  );
  for (const issue of errors) {
    console.error(`  ERROR [${issue.check}] ${issue.message}`);
  }
  for (const issue of warnings) {
    console.warn(`  WARNING [${issue.check}] ${issue.message}`);
  }
  console.info(`${def.id}: ${errors.length} errors, ${warnings.length} warnings`);
  return errors.length;
}

const requested = process.argv[2];
const selected = requested ? STAGES.filter((stage) => stage.id === requested) : STAGES;
if (selected.length === 0) {
  console.error(
    `Unknown stage: ${requested}. Known: ${STAGES.map((stage) => stage.id).join(', ')}`,
  );
  process.exit(1);
}
const errorCount = selected.reduce((total, stage) => total + reportStage(stage), 0);
console.info(`\n${selected.length} stages checked, ${errorCount} errors`);
process.exit(errorCount > 0 ? 1 : 0);
