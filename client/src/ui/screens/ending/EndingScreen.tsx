import { STAGES } from '@shared/stages';
import { actions, room } from '@/store';
import { MenuButton, Panel, RankLetter, ScreenFrame } from '../../components';
import { useNavLayer } from '../../hooks/useNavLayer';
import './EndingScreen.css';

export function EndingScreen() {
  const layer = useNavLayer<HTMLDivElement>();
  const results = room.value?.campaignResults ?? [];
  const stageCount = Math.max(STAGES.length, results.length);
  const stageIndexes = Array.from({ length: stageCount }, (_, index) => index);
  return (
    <ScreenFrame
      class="ending-screen"
      title="CAMPAIGN COMPLETE"
      layer={layer}
      footer={
        <MenuButton
          label="BACK TO TITLE"
          tone="gold"
          navDefault
          onPress={() => {
            actions.leaveRoom();
          }}
        />
      }
    >
      <Panel class="ending-ranks" title="RANKS">
        <ol class="ending-list">
          {stageIndexes.map((index) => {
            const result = results[index] ?? null;
            return (
              <li key={index} class="ending-row">
                <span class="ending-row-number">STAGE {index + 1}</span>
                <span class="ending-row-name cb-display">{STAGES[index]?.name ?? ''}</span>
                <span class="ending-row-score">{result ? result.score : '--'}</span>
                {result ? <RankLetter letter={result.letter} /> : <span class="ending-row-blank" />}
              </li>
            );
          })}
        </ol>
      </Panel>
    </ScreenFrame>
  );
}
