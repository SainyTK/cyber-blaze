import type { StageRuntime } from '@shared/sim';
import type { StageDef } from '@shared/types';
import type { AudioEngine, SfxId } from '../audio';
import type { BitmapFont, QuadStyle, Renderer, SpriteAtlas } from '../render';
import type { Camera } from './camera';
import type { Effects } from './effects';

export interface ViewContext {
  renderer: Renderer;
  atlas: SpriteAtlas;
  font: BitmapFont;
  effects: Effects;
  camera: Camera;
  audio: AudioEngine;
  stage: StageRuntime;
  stageDef: StageDef;
  time: number;
  delta: number;
  style: QuadStyle;
}

export function resetStyle(style: QuadStyle): QuadStyle {
  style.color = 0xffffff;
  style.alpha = 1;
  style.flash = 0;
  style.glow = 0.5;
  style.flipX = false;
  style.additive = false;
  style.rotation = 0;
  return style;
}

export function playAt(context: ViewContext, id: SfxId, x: number, gain = 1, pitch = 1): void {
  const view = context.camera.view;
  const centerX = view.left + view.width / 2;
  const offset = (x - centerX) / (view.width / 2);
  const distance = Math.max(0, Math.abs(offset) - 1);
  const falloff = Math.max(0, 1 - distance * 0.8);
  if (falloff <= 0.02) {
    return;
  }
  context.audio.playSfx(id, {
    pan: Math.max(-0.85, Math.min(0.85, offset * 0.7)),
    gain: gain * falloff,
    pitch,
  });
}
