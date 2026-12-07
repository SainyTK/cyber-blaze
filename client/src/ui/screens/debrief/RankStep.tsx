import { RANK_WEIGHTS } from '@shared/constants';
import type { RankResult } from '@shared/types';
import { useEffect, useState } from 'preact/hooks';
import { MenuButton, Panel, RankLetter, ScreenFrame } from '../../components';
import { SCORE_LABEL } from '../../constants/text';
import { useNavLayer } from '../../hooks/useNavLayer';
import { classNames } from '../../utils/classNames';
import { formatClock, formatPercent } from '../../utils/format';
import { ScoreRow } from './ScoreRow';
import { SquadStats } from './SquadStats';
import './RankStep.css';

const ROW_STAGGER_MS = 600;
const FIRST_ROW_MS = 300;
const ROW_COUNT = 4;
const STAMP_MS = FIRST_ROW_MS + ROW_COUNT * ROW_STAGGER_MS;
const SETTLE_MS = STAMP_MS + 900;

interface RankStepProps {
  result: RankResult;
  settledAtStart: boolean;
  onContinue: () => void;
}

export function RankStep({ result, settledAtStart, onContinue }: RankStepProps) {
  const layer = useNavLayer<HTMLDivElement>();
  const [settled, setSettled] = useState(settledAtStart);
  useEffect(() => {
    if (settled) {
      return;
    }
    const timer = window.setTimeout(() => {
      setSettled(true);
    }, SETTLE_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [settled]);
  const rows = [
    {
      label: SCORE_LABEL.time,
      raw: `${formatClock(result.clearSeconds)} / ${formatClock(result.parSeconds)}`,
      score: result.timeScore,
      weight: RANK_WEIGHTS.time,
    },
    {
      label: SCORE_LABEL.damage,
      raw: `${result.damageTaken}`,
      score: result.damageScore,
      weight: RANK_WEIGHTS.damage,
    },
    {
      label: SCORE_LABEL.core,
      raw: formatPercent(result.coreHpFraction),
      score: result.coreScore,
      weight: RANK_WEIGHTS.core,
    },
    {
      label: SCORE_LABEL.kills,
      raw: `${result.enemiesDestroyed}/${result.enemiesTotal}`,
      score: result.killScore,
      weight: RANK_WEIGHTS.kills,
    },
  ];
  return (
    <ScreenFrame
      class={classNames('rank-step', settled && 'rank-step-settled')}
      title="DEBRIEF"
      layer={layer}
      footer={
        <MenuButton
          label="CONTINUE"
          tone="gold"
          navDefault
          onPress={() => {
            if (settled) {
              onContinue();
            } else {
              setSettled(true);
            }
          }}
        />
      }
    >
      <div class="rank-step-body">
        <Panel class="rank-step-scores" title="SCORE">
          {rows.map((row, index) => (
            <ScoreRow key={row.label} {...row} delayMs={FIRST_ROW_MS + index * ROW_STAGGER_MS} />
          ))}
        </Panel>
        <Panel class="rank-step-rank" tone="gold" style={{ '--rank-delay': `${STAMP_MS}ms` }}>
          <RankLetter letter={result.letter} stamped />
          <p class="rank-step-total">
            <span>SCORE</span>
            <span class="rank-step-value">{result.score}</span>
          </p>
          <p class="rank-step-points">
            <span>SKILL POINTS</span>
            <span class="rank-step-value">+{result.skillPoints}</span>
          </p>
        </Panel>
        <SquadStats stats={result.heroStats} />
      </div>
    </ScreenFrame>
  );
}
