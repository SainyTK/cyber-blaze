import type { AtlasFrame, AtlasManifest, AtlasSpriteSet } from '@shared/types';
import { DEFAULT_STYLE, type QuadBatch, type QuadStyle } from './batch';
import type { BitmapFont } from './font';
import type { Texture } from './gl/texture';
import type { ProceduralTextures } from './procedural';

export interface AtlasPageTextures {
  albedo: Texture;
  normal: Texture;
}

export interface SpriteAtlas {
  manifest: AtlasManifest;
  pages: AtlasPageTextures[];
}

const scratch: QuadStyle = { ...DEFAULT_STYLE };
const cornerPoints = [0, 0, 0, 0, 0, 0, 0, 0];
const cornerUvs = [0, 0, 0, 0, 0, 0, 0, 0];

export function spriteSet(atlas: SpriteAtlas, name: string): AtlasSpriteSet | null {
  return atlas.manifest.sets[name] ?? null;
}

export function animationFrame(
  set: AtlasSpriteSet,
  animation: string,
  elapsedSeconds: number,
  fallback = 'idle',
): AtlasFrame | null {
  const clip =
    set.animations[animation] ?? set.animations[fallback] ?? Object.values(set.animations)[0];
  if (!clip || clip.frames.length === 0) {
    return set.frames[0] ?? null;
  }
  const step = Math.floor(Math.max(0, elapsedSeconds) * clip.fps);
  const index = clip.loop ? step % clip.frames.length : Math.min(step, clip.frames.length - 1);
  return set.frames[clip.frames[index]] ?? null;
}

export function animationFrameAt(
  set: AtlasSpriteSet,
  animation: string,
  progress: number,
): AtlasFrame | null {
  const clip = set.animations[animation];
  if (!clip || clip.frames.length === 0) {
    return set.frames[0] ?? null;
  }
  const index = Math.min(
    clip.frames.length - 1,
    Math.max(0, Math.floor(progress * clip.frames.length)),
  );
  return set.frames[clip.frames[index]] ?? null;
}

export function drawFrame(
  batch: QuadBatch,
  atlas: SpriteAtlas,
  frame: AtlasFrame,
  x: number,
  y: number,
  style: QuadStyle,
  scaleX = 1,
  scaleY = 1,
  lit = true,
): void {
  const page = atlas.pages[frame.page];
  if (!page) {
    return;
  }
  const pivotX = (style.flipX ? frame.w - frame.anchorX : frame.anchorX) * scaleX;
  batch.quad(
    page.albedo,
    lit ? page.normal : null,
    frame.x,
    frame.y,
    frame.w,
    frame.h,
    x,
    y,
    frame.w * scaleX,
    frame.h * scaleY,
    pivotX,
    frame.anchorY * scaleY,
    style,
  );
}

export function drawGlow(
  batch: QuadBatch,
  textures: ProceduralTextures,
  x: number,
  y: number,
  radius: number,
  color: number,
  alpha: number,
  intensity = 1,
): void {
  scratch.color = color;
  scratch.alpha = alpha;
  scratch.flash = 0;
  scratch.glow = Math.min(1, intensity / 4);
  scratch.flipX = false;
  scratch.additive = true;
  scratch.rotation = 0;
  batch.quad(
    textures.glow,
    null,
    0,
    0,
    64,
    64,
    x,
    y,
    radius * 2,
    radius * 2,
    radius,
    radius,
    scratch,
  );
}

export function drawRing(
  batch: QuadBatch,
  textures: ProceduralTextures,
  x: number,
  y: number,
  radius: number,
  color: number,
  alpha: number,
  squash = 1,
): void {
  scratch.color = color;
  scratch.alpha = alpha;
  scratch.flash = 0;
  scratch.glow = 0.4;
  scratch.flipX = false;
  scratch.additive = true;
  scratch.rotation = 0;
  batch.quad(
    textures.ring,
    null,
    0,
    0,
    64,
    64,
    x,
    y,
    radius * 2,
    radius * 2 * squash,
    radius,
    radius * squash,
    scratch,
  );
}

export function drawRect(
  batch: QuadBatch,
  textures: ProceduralTextures,
  x: number,
  y: number,
  width: number,
  height: number,
  color: number,
  alpha: number,
  additive = false,
  intensity = 1,
): void {
  scratch.color = color;
  scratch.alpha = alpha;
  scratch.flash = 0;
  scratch.glow = Math.min(1, intensity / 4);
  scratch.flipX = false;
  scratch.additive = additive;
  scratch.rotation = 0;
  batch.quad(textures.white, null, 0, 0, 1, 1, x, y, width, height, 0, 0, scratch);
}

export function drawSegment(
  batch: QuadBatch,
  textures: ProceduralTextures,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  width: number,
  color: number,
  alpha: number,
  intensity = 1,
  soft = true,
): void {
  const length = Math.hypot(x1 - x0, y1 - y0);
  if (length < 0.01) {
    return;
  }
  scratch.color = color;
  scratch.alpha = alpha;
  scratch.flash = 0;
  scratch.glow = Math.min(1, intensity / 4);
  scratch.flipX = false;
  scratch.additive = true;
  scratch.rotation = Math.atan2(y1 - y0, x1 - x0);
  const texture = soft ? textures.beam : textures.white;
  batch.quad(
    texture,
    null,
    0,
    0,
    texture.width,
    texture.height,
    x0,
    y0,
    length,
    width,
    0,
    width / 2,
    scratch,
  );
}

export function drawCircle(
  batch: QuadBatch,
  textures: ProceduralTextures,
  x: number,
  y: number,
  radius: number,
  color: number,
  alpha: number,
  phase: number,
): void {
  const dashes = Math.max(16, Math.round(radius / 3));
  const step = (Math.PI * 2) / dashes;
  for (let dash = 0; dash < dashes; dash += 2) {
    const from = phase + dash * step;
    const to = from + step;
    drawSegment(
      batch,
      textures,
      x + Math.cos(from) * radius,
      y + Math.sin(from) * radius,
      x + Math.cos(to) * radius,
      y + Math.sin(to) * radius,
      1,
      color,
      alpha,
      1.4,
      false,
    );
  }
}

export function drawStreak(
  batch: QuadBatch,
  textures: ProceduralTextures,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
  color: number,
  alpha: number,
  intensity = 1,
): void {
  scratch.color = color;
  scratch.alpha = alpha;
  scratch.flash = 0;
  scratch.glow = Math.min(1, intensity / 4);
  scratch.flipX = false;
  scratch.additive = true;
  scratch.rotation = angle;
  batch.quad(textures.streak, null, 0, 0, 32, 8, x, y, length, width, length, width / 2, scratch);
}

export function drawArc(
  batch: QuadBatch,
  textures: ProceduralTextures,
  centerX: number,
  centerY: number,
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number,
  squash: number,
  color: number,
  alpha: number,
  intensity = 1,
): void {
  const segments = 12;
  scratch.color = color;
  scratch.alpha = alpha;
  scratch.flash = 0;
  scratch.glow = Math.min(1, intensity / 4);
  scratch.flipX = false;
  scratch.additive = true;
  scratch.rotation = 0;
  for (let segment = 0; segment < segments; segment += 1) {
    const t0 = segment / segments;
    const t1 = (segment + 1) / segments;
    const a0 = startAngle + (endAngle - startAngle) * t0;
    const a1 = startAngle + (endAngle - startAngle) * t1;
    const taper0 = 0.25 + 0.75 * t0;
    const taper1 = 0.25 + 0.75 * t1;
    const middle = (innerRadius + outerRadius) / 2;
    const half = (outerRadius - innerRadius) / 2;
    cornerPoints[0] = centerX + Math.cos(a0) * (middle + half * taper0);
    cornerPoints[1] = centerY + Math.sin(a0) * (middle + half * taper0) * squash;
    cornerPoints[2] = centerX + Math.cos(a1) * (middle + half * taper1);
    cornerPoints[3] = centerY + Math.sin(a1) * (middle + half * taper1) * squash;
    cornerPoints[4] = centerX + Math.cos(a1) * (middle - half * taper1);
    cornerPoints[5] = centerY + Math.sin(a1) * (middle - half * taper1) * squash;
    cornerPoints[6] = centerX + Math.cos(a0) * (middle - half * taper0);
    cornerPoints[7] = centerY + Math.sin(a0) * (middle - half * taper0) * squash;
    cornerUvs[0] = t0;
    cornerUvs[1] = 0;
    cornerUvs[2] = t1;
    cornerUvs[3] = 0;
    cornerUvs[4] = t1;
    cornerUvs[5] = 1;
    cornerUvs[6] = t0;
    cornerUvs[7] = 1;
    batch.corners(textures.streak, cornerPoints, cornerUvs, scratch);
  }
}

export function drawText(
  batch: QuadBatch,
  font: BitmapFont,
  text: string,
  x: number,
  y: number,
  color: number,
  alpha = 1,
  align: 'left' | 'center' | 'right' = 'left',
  outline = true,
): void {
  let width = 0;
  for (const glyph of text) {
    width += font.advance.get(glyph) ?? 4;
  }
  let cursor = Math.round(align === 'center' ? x - width / 2 : align === 'right' ? x - width : x);
  const top = Math.round(y);
  scratch.flash = 0;
  scratch.glow = 0.25;
  scratch.flipX = false;
  scratch.additive = false;
  scratch.rotation = 0;
  for (const glyph of text) {
    const index = font.index.get(glyph);
    const advance = font.advance.get(glyph) ?? 4;
    if (index !== undefined && glyph !== ' ') {
      const sourceX = (index % font.columns) * font.cellWidth;
      const sourceY = Math.floor(index / font.columns) * font.cellHeight;
      if (outline) {
        scratch.color = 0x05070d;
        scratch.alpha = alpha * 0.9;
        batch.quad(
          font.texture,
          null,
          sourceX,
          sourceY,
          font.cellWidth,
          font.cellHeight,
          cursor + 1,
          top + 1,
          font.cellWidth,
          font.cellHeight,
          0,
          0,
          scratch,
        );
      }
      scratch.color = color;
      scratch.alpha = alpha;
      batch.quad(
        font.texture,
        null,
        sourceX,
        sourceY,
        font.cellWidth,
        font.cellHeight,
        cursor,
        top,
        font.cellWidth,
        font.cellHeight,
        0,
        0,
        scratch,
      );
    }
    cursor += advance;
  }
}
