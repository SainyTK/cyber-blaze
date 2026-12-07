import type { JSX } from 'preact';
import { ACTION_LABELS, TARGET_LABELS } from '../constants/actions';
import { UNBOUND_LABEL } from '../constants/code-labels';
import { cancelBindingCapture, captureBinding, capturingSlot } from '../state/binding-capture';
import { input } from '../system';
import type { BindingTarget, GameAction } from '../types';
import { describeCode } from '../utils/describe-code';

interface BindingCellProps {
  target: BindingTarget;
  action: GameAction;
}

const CAPTURE_PROMPTS: Record<BindingTarget, string> = {
  keyboard1: 'PRESS A KEY',
  keyboard2: 'PRESS A KEY',
  gamepad: 'PRESS A BUTTON',
};

export function BindingCell({ target, action }: BindingCellProps): JSX.Element {
  const slot = capturingSlot.value;
  const capturing = slot?.target === target && slot.action === action;
  const codes = input.bindings.value[target][action];
  const toggleCapture = (): void => {
    if (capturing) {
      cancelBindingCapture();
      return;
    }
    void captureBinding(target, action);
  };
  return (
    <button
      type="button"
      class="bindings-cell"
      data-capturing={capturing}
      data-unbound={codes.length === 0}
      aria-label={`${TARGET_LABELS[target]} ${ACTION_LABELS[action]}`}
      onClick={toggleCapture}
    >
      {capturing && CAPTURE_PROMPTS[target]}
      {!capturing && codes.length === 0 && UNBOUND_LABEL}
      {!capturing &&
        codes.map((code) => (
          <span key={code} class="bindings-key">
            {describeCode(code)}
          </span>
        ))}
    </button>
  );
}
