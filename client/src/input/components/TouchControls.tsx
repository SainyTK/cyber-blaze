import type { JSX } from 'preact';
import { viewport } from '@/store';
import { input } from '../system';
import { touchScale } from '../utils/touch-scale';
import { TouchButton } from './TouchButton';
import { TouchSkillButton } from './TouchSkillButton';
import { TouchStick } from './TouchStick';
import './touch-controls.css';

export function TouchControls(): JSX.Element {
  const active = input.touchActive.value;
  const view = viewport.value;
  const style = {
    '--touch-scale': touchScale(view),
    '--touch-deck-top': `${view.gameTop + view.gameHeight}px`,
  };
  return (
    <div
      class="touch-controls"
      data-layout={view.portrait ? 'portrait' : 'landscape'}
      hidden={!active}
      style={style}
    >
      {active && (
        <>
          <TouchStick />
          <div class="touch-cluster">
            <TouchSkillButton skill="skill1" />
            <TouchSkillButton skill="skill2" />
            <TouchButton action="shoot" />
            <TouchButton action="dash" />
            <TouchButton action="attack" />
            <TouchButton action="jump" />
          </div>
          <TouchButton action="pause" />
        </>
      )}
    </div>
  );
}
