import type { JSX } from 'preact';
import { useEffect } from 'preact/hooks';
import { ACTION_LABELS, BINDING_TARGETS, GAME_ACTIONS, TARGET_LABELS } from '../constants/actions';
import { cancelBindingCapture } from '../state/binding-capture';
import { input } from '../system';
import { BindingCell } from './BindingCell';
import './bindings-editor.css';

export function BindingsEditor(): JSX.Element {
  useEffect(() => cancelBindingCapture, []);
  return (
    <div class="bindings-editor">
      <table class="bindings-table">
        <thead>
          <tr>
            <th scope="col">ACTION</th>
            {BINDING_TARGETS.map((target) => (
              <th key={target} scope="col">
                {TARGET_LABELS[target]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {GAME_ACTIONS.map((action) => (
            <tr key={action}>
              <th scope="row">{ACTION_LABELS[action]}</th>
              {BINDING_TARGETS.map((target) => (
                <td key={target} data-target={TARGET_LABELS[target]}>
                  <BindingCell target={target} action={action} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div class="bindings-footer">
        <button type="button" class="bindings-reset" onClick={() => input.resetBindings()}>
          RESET BINDINGS
        </button>
      </div>
    </div>
  );
}
