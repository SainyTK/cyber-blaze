import { STAGES } from '@shared/stages';
import { actions, localClientId, room } from '@/store';
import { MenuButton, PixelIcon, StageBrief } from '../../components';
import './StageSelector.css';

export function StageSelector() {
  const currentRoom = room.value;
  if (!currentRoom) {
    return null;
  }
  const stageIndex = currentRoom.stageIndex;
  const canPick = currentRoom.hostClientId === localClientId.value && STAGES.length > 1;
  return (
    <div class="stage-selector">
      <StageBrief stageIndex={stageIndex} />
      {canPick ? (
        <div class="stage-selector-steps">
          <MenuButton
            class="stage-selector-step"
            disabled={stageIndex <= 0}
            onPress={() => {
              actions.selectStage(stageIndex - 1);
            }}
          >
            <PixelIcon name="arrowLeft" />
          </MenuButton>
          <MenuButton
            class="stage-selector-step"
            disabled={stageIndex >= STAGES.length - 1}
            onPress={() => {
              actions.selectStage(stageIndex + 1);
            }}
          >
            <PixelIcon name="arrowRight" />
          </MenuButton>
        </div>
      ) : null}
    </div>
  );
}
