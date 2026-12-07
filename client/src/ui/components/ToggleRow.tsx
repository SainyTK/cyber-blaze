import { actions } from '@/store';
import { classNames } from '../utils/classNames';
import './ToggleRow.css';

interface ToggleRowProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

export function ToggleRow({ label, value, onChange }: ToggleRowProps) {
  return (
    <button
      type="button"
      class="toggle-row"
      aria-pressed={value}
      onClick={() => {
        actions.playUiSound('select');
        onChange(!value);
      }}
    >
      <span class="toggle-row-label">{label}</span>
      <span class={classNames('toggle-row-state', value && 'toggle-row-state-on')}>
        {value ? 'ON' : 'OFF'}
      </span>
    </button>
  );
}
