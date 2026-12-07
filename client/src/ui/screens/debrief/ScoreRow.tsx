import { clampFraction, formatPercent } from '../../utils/format';
import './ScoreRow.css';

interface ScoreRowProps {
  label: string;
  raw: string;
  score: number;
  weight: number;
  delayMs: number;
}

export function ScoreRow({ label, raw, score, weight, delayMs }: ScoreRowProps) {
  return (
    <div
      class="score-row"
      style={{
        '--score-target': Math.round(score),
        '--score-fraction': formatPercent(clampFraction(weight > 0 ? score / weight : 0)),
        '--score-delay': `${delayMs}ms`,
      }}
    >
      <span class="score-row-label">{label}</span>
      <span class="score-row-score">
        <span class="score-row-count" role="img" aria-label={`${Math.round(score)}`} />
        <span class="score-row-weight">/{weight}</span>
      </span>
      <span class="score-row-bar">
        <span class="score-row-fill" />
      </span>
      <span class="score-row-raw">{raw}</span>
    </div>
  );
}
