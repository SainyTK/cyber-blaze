import { actions } from '@/store';
import { useNavAdjust } from '../hooks/useNavAdjust';
import { classNames } from '../utils/classNames';
import { clampFraction } from '../utils/format';
import './StepSlider.css';

const STEP_COUNT = 10;
const STEP_INDEXES = Array.from({ length: STEP_COUNT }, (_, index) => index);

interface StepSliderProps {
  label: string;
  value: number;
  navDefault?: boolean;
  onChange: (value: number) => void;
}

export function StepSlider({ label, value, navDefault = false, onChange }: StepSliderProps) {
  const filled = Math.round(clampFraction(value) * STEP_COUNT);
  const setFilled = (next: number) => {
    const clamped = Math.min(STEP_COUNT, Math.max(0, next));
    if (clamped !== filled) {
      actions.playUiSound('move');
      onChange(clamped / STEP_COUNT);
    }
  };
  const range = useNavAdjust<HTMLInputElement>((step) => {
    setFilled(filled + step);
  });
  return (
    <label class="step-slider">
      <span class="step-slider-label">{label}</span>
      <span class="step-slider-track">
        {STEP_INDEXES.map((index) => (
          <span
            key={index}
            class={classNames('step-slider-cell', index < filled && 'step-slider-cell-on')}
          />
        ))}
        <input
          ref={range}
          class="step-slider-range"
          type="range"
          min={0}
          max={STEP_COUNT}
          step={1}
          value={filled}
          data-nav-default={navDefault ? '' : undefined}
          onInput={(event) => {
            setFilled(Number(event.currentTarget.value));
          }}
        />
      </span>
      <span class="step-slider-value">{filled * STEP_COUNT}</span>
    </label>
  );
}
