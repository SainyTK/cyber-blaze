import type { DeviceIntent } from '@/input/types';

export const SHARED_CURSOR = -1;

export interface FocusRing {
  cursor: number;
  left: number;
  top: number;
  width: number;
  height: number;
  color: string;
}

export interface NavLayerHandlers {
  onBack?: (cursor: number) => void;
  onIntent?: (entry: DeviceIntent) => boolean;
}

export type AdjustHandler = (step: -1 | 1) => void;
