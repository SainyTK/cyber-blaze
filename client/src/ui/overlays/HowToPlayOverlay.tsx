import { input } from '@/input';
import type { BindingTarget, GameAction } from '@/input/types';
import { MenuButton } from '../components';
import { HOW_TO_PLAY_RULES } from '../constants/text';
import { closeOverlay } from '../state';
import { OverlayFrame } from './OverlayFrame';
import './HowToPlayOverlay.css';

const CONTROL_ROWS: { label: string; actions: GameAction[] }[] = [
  { label: 'MOVE', actions: ['left', 'right'] },
  { label: 'JUMP', actions: ['jump'] },
  { label: 'DASH', actions: ['dash'] },
  { label: 'ATTACK', actions: ['attack'] },
  { label: 'SHOOT', actions: ['shoot'] },
  { label: 'SKILL I', actions: ['skill1'] },
  { label: 'SKILL II', actions: ['skill2'] },
  { label: 'BUILD', actions: ['build'] },
  { label: 'PAUSE', actions: ['pause'] },
];

const CONTROL_TARGETS: { label: string; target: BindingTarget }[] = [
  { label: 'KEYBOARD', target: 'keyboard1' },
  { label: 'GAMEPAD', target: 'gamepad' },
];

export function HowToPlayOverlay() {
  const bindings = input.bindings.value;
  return (
    <OverlayFrame
      class="how-to-play"
      title="HOW TO PLAY"
      onBack={closeOverlay}
      footer={<MenuButton label="BACK" sound="back" navDefault onPress={closeOverlay} />}
    >
      <div class="how-to-play-grid">
        <section class="how-to-play-section">
          <h2 class="how-to-play-heading">RULES</h2>
          <ol class="how-to-play-rules cb-body">
            {HOW_TO_PLAY_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ol>
        </section>
        <section class="how-to-play-section">
          <h2 class="how-to-play-heading">CONTROLS</h2>
          <table class="how-to-play-controls">
            <thead>
              <tr>
                <th />
                {CONTROL_TARGETS.map((column) => (
                  <th key={column.target} scope="col">
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CONTROL_ROWS.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {CONTROL_TARGETS.map((column) => (
                    <td key={column.target}>
                      {bindings
                        ? row.actions
                            .map((action) => input.describeBinding(column.target, action))
                            .join(' ')
                        : ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </OverlayFrame>
  );
}
