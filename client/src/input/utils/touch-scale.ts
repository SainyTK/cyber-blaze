import {
  TOUCH_FIXED_HEIGHT,
  TOUCH_MAX_SCALE,
  TOUCH_REFERENCE_SIDE,
  TOUCH_SCALED_HEIGHT,
} from '../constants/tuning';

export interface TouchArea {
  cssWidth: number;
  cssHeight: number;
  portrait: boolean;
  gameTop: number;
  gameHeight: number;
}

export function touchScale(area: TouchArea): number {
  const shortSide = Math.min(area.cssWidth, area.cssHeight);
  const controlHeight = area.portrait
    ? area.cssHeight - area.gameTop - area.gameHeight
    : area.cssHeight;
  const fit = Math.min(
    shortSide / TOUCH_REFERENCE_SIDE,
    (controlHeight - TOUCH_FIXED_HEIGHT) / TOUCH_SCALED_HEIGHT,
  );
  return Math.min(TOUCH_MAX_SCALE, Math.max(1, fit));
}
