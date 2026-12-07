import { classNames } from '../../utils/classNames';
import { clampFraction, formatPercent } from '../../utils/format';
import './HudBar.css';

interface HudBarProps {
  kind: 'health' | 'energy' | 'revive';
  fraction: number;
}

const LOW_HEALTH_FRACTION = 0.25;

export function HudBar({ kind, fraction }: HudBarProps) {
  const clamped = clampFraction(fraction);
  const low = kind === 'health' && clamped <= LOW_HEALTH_FRACTION;
  return (
    <div class={classNames('hud-bar', `hud-bar-${kind}`, low && 'hud-bar-low')}>
      <div class="hud-bar-ghost" style={{ width: formatPercent(clamped) }} />
      <div class="hud-bar-fill" style={{ width: formatPercent(clamped) }} />
    </div>
  );
}
