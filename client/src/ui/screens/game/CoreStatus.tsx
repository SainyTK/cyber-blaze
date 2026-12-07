import { useRef } from 'preact/hooks';
import { hudMatch } from '@/store';
import { CrystalCount, PixelIcon } from '../../components';
import { classNames } from '../../utils/classNames';
import { clampFraction, formatCountdown, formatPercent } from '../../utils/format';
import { ConnectionIndicator } from './ConnectionIndicator';
import { PauseButton } from './PauseButton';
import './CoreStatus.css';

const CRACK_THRESHOLDS = [0.75, 0.5, 0.25];
const GOLD_UNTIL_FRACTION = 0.7;
const RED_FROM_FRACTION = 0.25;

function goldShare(fraction: number): number {
  return clampFraction((fraction - RED_FROM_FRACTION) / (GOLD_UNTIL_FRACTION - RED_FROM_FRACTION));
}

interface CoreStatusProps {
  showPause: boolean;
}

export function CoreStatus({ showPause }: CoreStatusProps) {
  const match = hudMatch.value;
  const previousHp = useRef(match?.coreHp ?? 0);
  const hits = useRef(0);
  if (!match) {
    return null;
  }
  if (match.coreHp < previousHp.current) {
    hits.current += 1;
  }
  previousHp.current = match.coreHp;
  const fraction = clampFraction(match.coreMaxHp > 0 ? match.coreHp / match.coreMaxHp : 0);
  const counting = match.phase === 'break' || match.phase === 'intro';
  return (
    <div class="core-status">
      <div
        class={classNames(
          'core-status-row',
          hits.current > 0 &&
            (hits.current % 2 === 0 ? 'core-status-hit-even' : 'core-status-hit-odd'),
        )}
        style={{ '--core-gold': formatPercent(goldShare(fraction)) }}
      >
        <PixelIcon name="core" class="core-status-glyph" />
        <div class="core-status-bar">
          <div class="core-status-fill" style={{ width: formatPercent(fraction) }} />
          {CRACK_THRESHOLDS.map((threshold, index) =>
            fraction < threshold ? (
              <PixelIcon
                key={threshold}
                name="crack"
                class={`core-status-crack core-status-crack-${index}`}
              />
            ) : null,
          )}
        </div>
        {showPause ? <PauseButton /> : null}
      </div>
      <div class="core-status-meta">
        <span class="core-status-wave">
          WAVE {match.wave}/{match.waveCount}
        </span>
        {counting ? (
          <span class="core-status-next">NEXT {formatCountdown(match.nextWaveSeconds)}</span>
        ) : null}
        <CrystalCount value={match.crystals} />
        <ConnectionIndicator />
      </div>
    </div>
  );
}
