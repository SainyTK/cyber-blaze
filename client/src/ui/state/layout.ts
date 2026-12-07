import { computed } from '@preact/signals';
import { viewport } from '@/store';
import {
  MIN_UI_UNIT,
  PORTRAIT_ART_SIZE,
  PORTRAIT_MAX_UI_WIDTH,
  ROOMY_MIN_UI_HEIGHT,
  ROOMY_MIN_UI_WIDTH,
  SHORT_MAX_UI_HEIGHT,
} from '../constants/layout';

type LayoutMode = 'standard' | 'short' | 'portrait';

export const uiUnit = computed(() => Math.max(MIN_UI_UNIT, Math.floor(viewport.value.pixelScale)));

export const uiWidth = computed(() => {
  const cssWidth = viewport.value.cssWidth > 0 ? viewport.value.cssWidth : window.innerWidth;
  return cssWidth / uiUnit.value;
});

export const uiHeight = computed(() => {
  const cssHeight = viewport.value.cssHeight > 0 ? viewport.value.cssHeight : window.innerHeight;
  return cssHeight / uiUnit.value;
});

export const layoutMode = computed<LayoutMode>(() => {
  if (viewport.value.portrait || uiWidth.value < PORTRAIT_MAX_UI_WIDTH) {
    return 'portrait';
  }
  if (uiHeight.value < SHORT_MAX_UI_HEIGHT) {
    return 'short';
  }
  return 'standard';
});

export const roomyLayout = computed(
  () => uiWidth.value >= ROOMY_MIN_UI_WIDTH && uiHeight.value >= ROOMY_MIN_UI_HEIGHT,
);

export function portraitPixels(unitsWide: number): number {
  const scale = Math.max(1, Math.floor((unitsWide * uiUnit.value) / PORTRAIT_ART_SIZE));
  return scale * PORTRAIT_ART_SIZE;
}
