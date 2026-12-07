import { VIEW_HEIGHT } from '@shared/constants';
import { viewport } from '../store';

const MAX_DEVICE_RATIO = 3;
const PORTRAIT_BAND_ASPECT = 0.74;
const PORTRAIT_BAND_LIMIT = 0.52;
const MIN_VIEW_WIDTH = 380;

export interface CanvasLayout {
  baseWidth: number;
  baseHeight: number;
  pixelScale: number;
  cssLeft: number;
  cssTop: number;
  cssScale: number;
}

export function layoutCanvas(canvas: HTMLCanvasElement): CanvasLayout {
  const cssWidth = Math.max(1, window.innerWidth);
  const cssHeight = Math.max(1, window.innerHeight);
  const ratio = Math.min(MAX_DEVICE_RATIO, window.devicePixelRatio || 1);
  const touch = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  const portrait = cssHeight > cssWidth * 1.15;
  const bandHeight =
    portrait && touch
      ? Math.round(Math.min(cssHeight * PORTRAIT_BAND_LIMIT, cssWidth * PORTRAIT_BAND_ASPECT))
      : cssHeight;
  const deviceWidth = Math.round(cssWidth * ratio);
  const deviceHeight = Math.round(bandHeight * ratio);
  let pixelScale = Math.max(1, Math.round(deviceHeight / VIEW_HEIGHT));
  while (pixelScale > 1 && deviceWidth / pixelScale < MIN_VIEW_WIDTH) {
    pixelScale -= 1;
  }
  if (canvas.width !== deviceWidth || canvas.height !== deviceHeight) {
    canvas.width = deviceWidth;
    canvas.height = deviceHeight;
  }
  canvas.style.position = 'fixed';
  canvas.style.left = '0';
  canvas.style.top = '0';
  canvas.style.display = 'block';
  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${bandHeight}px`;
  const uiScale = Math.max(1, Math.round(pixelScale / ratio));
  const current = viewport.value;
  if (
    current.cssWidth !== cssWidth ||
    current.cssHeight !== cssHeight ||
    current.pixelScale !== uiScale ||
    current.gameHeight !== bandHeight ||
    current.touch !== touch
  ) {
    viewport.value = {
      cssWidth,
      cssHeight,
      pixelScale: uiScale,
      portrait: portrait && touch,
      touch,
      gameTop: 0,
      gameHeight: bandHeight,
    };
  }
  return {
    baseWidth: Math.ceil(deviceWidth / pixelScale),
    baseHeight: Math.ceil(deviceHeight / pixelScale),
    pixelScale,
    cssLeft: 0,
    cssTop: 0,
    cssScale: 1 / ratio,
  };
}
