import type { ComponentChildren } from 'preact';
import { actions } from '@/store';
import { classNames } from '../../utils/classNames';

export type PlateDirection = 'up' | 'right' | 'down' | 'left';

interface BuildPlateProps {
  direction: PlateDirection;
  highlighted: boolean;
  disabled: boolean;
  onPress: () => void;
  children: ComponentChildren;
}

export function BuildPlate({
  direction,
  highlighted,
  disabled,
  onPress,
  children,
}: BuildPlateProps) {
  return (
    <button
      type="button"
      class={classNames(
        'build-plate',
        `build-plate-${direction}`,
        highlighted && 'build-plate-highlighted',
      )}
      aria-disabled={disabled}
      data-nav="off"
      onClick={() => {
        actions.playUiSound(disabled ? 'denied' : 'select');
        onPress();
      }}
    >
      {children}
    </button>
  );
}
