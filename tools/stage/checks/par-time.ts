import { PAR_TOLERANCE } from '../constants';
import { warningIssue } from '../issues';
import { estimateParSeconds } from '../par-estimate';
import type { Issue, StageContext } from '../types';

const CHECK = 'par time';

export function checkParTime(context: StageContext): Issue[] {
  const estimate = estimateParSeconds(context);
  const par = context.def.parTimeSeconds;
  if (Math.abs(par - estimate) > estimate * PAR_TOLERANCE) {
    return [
      warningIssue(
        CHECK,
        `parTimeSeconds is ${par}, the wave spawn windows plus march and boss time come to ${estimate}`,
      ),
    ];
  }
  return [];
}
