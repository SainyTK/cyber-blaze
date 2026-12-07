import { STAGES } from '@shared/stages';
import type { ComponentChildren } from 'preact';
import { classNames } from '../utils/classNames';
import './StageBrief.css';

interface StageBriefProps {
  stageIndex: number;
  label?: string;
  class?: string;
  children?: ComponentChildren;
}

export function StageBrief({
  stageIndex,
  label = 'STAGE',
  class: className,
  children,
}: StageBriefProps) {
  const stage = STAGES[stageIndex];
  return (
    <div class={classNames('stage-brief', className)}>
      <div class="stage-brief-head">
        <span class="stage-brief-number">
          {label} {stageIndex + 1}
        </span>
        {stage ? <span class="stage-brief-name cb-display">{stage.name}</span> : null}
      </div>
      {stage ? <p class="stage-brief-subtitle cb-body">{stage.subtitle}</p> : null}
      {stage ? <p class="stage-brief-text cb-body">{stage.briefing}</p> : null}
      {children}
    </div>
  );
}
