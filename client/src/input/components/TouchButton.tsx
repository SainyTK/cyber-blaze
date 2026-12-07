import type { JSX, TargetedPointerEvent } from 'preact';
import { useRef } from 'preact/hooks';
import { ACTION_LABELS } from '../constants/actions';
import type { GlyphName } from '../constants/glyphs';
import { touchPad } from '../system';
import { PixelGlyph } from './PixelGlyph';

interface TouchButtonProps {
  action: GlyphName;
  readiness?: number;
}

type ButtonPointerEvent = TargetedPointerEvent<HTMLButtonElement>;

export function TouchButton({ action, readiness = 1 }: TouchButtonProps): JSX.Element {
  const pointerId = useRef<number | null>(null);
  const pressed = touchPad.isHeld(action);
  const ready = readiness >= 1;

  const press = (event: ButtonPointerEvent): void => {
    event.preventDefault();
    if (pointerId.current !== null && touchPad.isHeld(action)) {
      return;
    }
    pointerId.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    touchPad.press(action);
  };

  const release = (event: ButtonPointerEvent): void => {
    if (pointerId.current !== event.pointerId) {
      return;
    }
    pointerId.current = null;
    touchPad.release(action);
  };

  return (
    <button
      type="button"
      class={`touch-button touch-button--${action}`}
      data-nav="off"
      tabIndex={-1}
      aria-label={ACTION_LABELS[action]}
      aria-pressed={pressed}
      data-pressed={pressed}
      data-ready={ready}
      onPointerDown={press}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(event) => event.preventDefault()}
    >
      {!ready && (
        <span
          class="touch-button__charge"
          style={{ height: `${Math.round(Math.max(0, readiness) * 100)}%` }}
        />
      )}
      <PixelGlyph name={action} />
    </button>
  );
}
