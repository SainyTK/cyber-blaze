import { classNames } from '../../utils/classNames';
import { clampFraction, formatPercent } from '../../utils/format';
import './SkillIcon.css';

interface SkillIconProps {
  numeral: string;
  fraction: number;
  affordable: boolean;
}

export function SkillIcon({ numeral, fraction, affordable }: SkillIconProps) {
  const charge = clampFraction(fraction);
  return (
    <span
      class={classNames(
        'skill-icon',
        charge >= 1 && 'skill-icon-charged',
        !affordable && 'skill-icon-unaffordable',
      )}
    >
      <span class="skill-icon-fill" style={{ height: formatPercent(charge) }} />
      <span class="skill-icon-numeral">{numeral}</span>
    </span>
  );
}
