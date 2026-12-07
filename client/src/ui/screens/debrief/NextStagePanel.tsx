import { BOSSES, ELEMENT_LABEL, STAGE_BOSSES } from '@shared/constants';
import { STAGES } from '@shared/stages';
import { room } from '@/store';
import { ElementIcon, Panel, StageBrief } from '../../components';
import { classNames } from '../../utils/classNames';
import './NextStagePanel.css';

interface NextStagePanelProps {
  compact: boolean;
}

export function NextStagePanel({ compact }: NextStagePanelProps) {
  const stageIndex = room.value?.stageIndex ?? 0;
  const stage = STAGES[stageIndex];
  const boss = stage ? BOSSES[STAGE_BOSSES[stage.id].boss] : null;
  return (
    <Panel class={classNames('next-stage', compact && 'next-stage-compact')}>
      <StageBrief stageIndex={stageIndex} label="NEXT STAGE">
        {boss ? (
          <p class="next-stage-boss">
            <span class="next-stage-boss-name">{boss.name}</span>
            <span class="next-stage-boss-label">WEAK TO</span>
            <ElementIcon element={boss.weakness} />
            <span>{ELEMENT_LABEL[boss.weakness]}</span>
          </p>
        ) : null}
      </StageBrief>
    </Panel>
  );
}
