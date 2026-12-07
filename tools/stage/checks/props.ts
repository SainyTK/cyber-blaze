import { errorIssue, pixel } from '../issues';
import { standsOnSurface } from '../tiles';
import type { Issue, StageContext } from '../types';

const CHECK = 'props';

export function checkProps(context: StageContext): Issue[] {
  const issues: Issue[] = [];
  const props = context.def.props;
  if (props.length > 0 && context.propNames.length === 0) {
    return [errorIssue(CHECK, `sprites.json has no prop set props-${context.def.id}`)];
  }
  props.forEach((prop, index) => {
    const label = `prop ${index} (${prop.sprite}) at ${pixel(prop.x, prop.y)}`;
    if (!context.propNames.includes(prop.sprite)) {
      issues.push(errorIssue(CHECK, `${label} is not one of: ${context.propNames.join(', ')}`));
    }
    if (prop.layer === 'back' && !standsOnSurface(context, prop.x, prop.y)) {
      issues.push(
        errorIssue(CHECK, `${label} is on the back layer but does not stand on a surface`),
      );
    }
  });
  return issues;
}
