import type { JSX, TargetedPointerEvent } from 'preact';
import { useRef } from 'preact/hooks';
import { viewport } from '@/store';
import { TOUCH_KNOB_TRAVEL, TOUCH_STICK_RADIUS } from '../constants/tuning';
import { touchPad } from '../system';
import { touchScale } from '../utils/touch-scale';
import { dragStick, placeStick } from '../utils/touch-stick';

type StickPointerEvent = TargetedPointerEvent<HTMLDivElement>;

export function TouchStick(): JSX.Element {
  const pointerId = useRef<number | null>(null);
  const stick = touchPad.stick.value;
  const scale = touchScale(viewport.value);
  const radius = TOUCH_STICK_RADIUS * scale;
  const travel = TOUCH_KNOB_TRAVEL * scale;

  const begin = (event: StickPointerEvent): void => {
    event.preventDefault();
    if (pointerId.current !== null && touchPad.stick.peek()) {
      return;
    }
    const zone = event.currentTarget.getBoundingClientRect();
    pointerId.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    touchPad.moveStick(
      placeStick(event.clientX - zone.left, event.clientY - zone.top, radius, zone),
    );
  };

  const move = (event: StickPointerEvent): void => {
    const current = touchPad.stick.peek();
    if (pointerId.current !== event.pointerId || !current) {
      return;
    }
    const zone = event.currentTarget.getBoundingClientRect();
    touchPad.moveStick(
      dragStick(
        current.baseX,
        current.baseY,
        event.clientX - zone.left,
        event.clientY - zone.top,
        radius,
        zone,
      ),
    );
  };

  const end = (event: StickPointerEvent): void => {
    if (pointerId.current !== event.pointerId) {
      return;
    }
    pointerId.current = null;
    touchPad.moveStick(null);
  };

  return (
    <div
      class="touch-stick"
      role="application"
      aria-label="MOVE"
      data-active={stick !== null}
      onPointerDown={begin}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onContextMenu={(event) => event.preventDefault()}
    >
      <div
        class="touch-stick__base"
        style={stick ? { left: `${stick.baseX}px`, top: `${stick.baseY}px` } : undefined}
      >
        <div
          class="touch-stick__knob"
          style={
            stick
              ? { transform: `translate(${stick.x * travel}px, ${stick.y * travel}px)` }
              : undefined
          }
        />
      </div>
    </div>
  );
}
