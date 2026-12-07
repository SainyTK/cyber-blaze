import { CHIP_ELEMENTS, type ChipElement, ELEMENT_LABEL } from '@shared/constants';
import type { SeatState } from '@shared/types';
import { actions } from '@/store';
import { ElementIcon } from '../../components';
import { ChipEffect } from './ChipEffect';
import './ChipPicker.css';

export const CHIP_FOCUS_PREFIX = 'chip:';

interface ChipPickerProps {
  seat: SeatState;
  shownChip: ChipElement | null;
  showEffect: boolean;
}

export function ChipPicker({ seat, shownChip, showEffect }: ChipPickerProps) {
  const pick = (chip: ChipElement) => {
    if (seat.ready) {
      actions.playUiSound('denied');
      return;
    }
    actions.playUiSound('select');
    actions.setChip(seat.localIndex, seat.chip === chip ? 'none' : chip);
  };
  return (
    <div class="chip-picker">
      <div class="chip-picker-options">
        {CHIP_ELEMENTS.map((chip) => (
          <button
            key={chip}
            type="button"
            class="chip-picker-option"
            data-nav={`${CHIP_FOCUS_PREFIX}${chip}`}
            aria-label={ELEMENT_LABEL[chip]}
            aria-pressed={seat.chip === chip}
            aria-disabled={seat.ready}
            onClick={() => {
              pick(chip);
            }}
          >
            <ElementIcon element={chip} />
          </button>
        ))}
      </div>
      {showEffect ? <ChipEffect class="chip-picker-effect" chip={shownChip} /> : null}
    </div>
  );
}
