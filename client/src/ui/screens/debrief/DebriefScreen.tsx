import { useState } from 'preact/hooks';
import { room } from '@/store';
import { LoadoutStep } from './LoadoutStep';
import { RankStep } from './RankStep';

type DebriefStep = 'rank' | 'loadout';

export function DebriefScreen() {
  const result = room.value?.lastResult ?? null;
  const [step, setStep] = useState<DebriefStep>(result ? 'rank' : 'loadout');
  const [rankSeen, setRankSeen] = useState(false);
  if (step === 'rank' && result) {
    return (
      <RankStep
        result={result}
        settledAtStart={rankSeen}
        onContinue={() => {
          setRankSeen(true);
          setStep('loadout');
        }}
      />
    );
  }
  return (
    <LoadoutStep
      onShowRank={
        result
          ? () => {
              setStep('rank');
            }
          : null
      }
    />
  );
}
