import { GRID_LIMIT, KNOWN_GLYPHS } from '../constants';
import { errorIssue } from '../issues';
import type { Issue, StageContext } from '../types';

const CHECK = 'grid';

export function checkGrid(context: StageContext): Issue[] {
  const issues: Issue[] = [];
  const rows = context.def.rows;
  const known: readonly string[] = KNOWN_GLYPHS;
  if (rows.length === 0) {
    return [errorIssue(CHECK, 'the stage has no rows')];
  }
  const width = rows[0].length;
  rows.forEach((row, index) => {
    if (row.length !== width) {
      issues.push(errorIssue(CHECK, `row ${index} has ${row.length} columns, expected ${width}`));
    }
    const unknown = [...new Set(row)].filter((glyph) => !known.includes(glyph));
    if (unknown.length > 0) {
      issues.push(errorIssue(CHECK, `row ${index} has unknown glyphs: ${unknown.join(' ')}`));
    }
  });
  if (width > GRID_LIMIT.columns) {
    issues.push(errorIssue(CHECK, `${width} columns, the limit is ${GRID_LIMIT.columns}`));
  }
  if (rows.length > GRID_LIMIT.rows) {
    issues.push(errorIssue(CHECK, `${rows.length} rows, the limit is ${GRID_LIMIT.rows}`));
  }
  return issues;
}
