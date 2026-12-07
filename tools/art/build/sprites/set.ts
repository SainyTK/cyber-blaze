import type { AtlasAnimation } from '@shared/types';
import { DEFAULT_FPS, DEFAULT_LOOP } from '../constants';
import type { SpriteFrame, SpriteSet } from '../types';
import { type AnchorProbe, settleAnchor } from './anchor';
import { type DraftFrame, type FrameStyle, renderFrame } from './frame';
import { bodyScale, cellScale, referenceSheet } from './scale';
import { cellNames, type LoadedSheet, loadSheet, type SpriteJob } from './sheet';
import { frameStyle, setStyle } from './style';

interface NamedDraft {
  animation: string;
  sheet: LoadedSheet;
  draft: DraftFrame;
}

async function loadSheets(jobs: SpriteJob[]): Promise<LoadedSheet[]> {
  const sheets: LoadedSheet[] = [];
  for (const job of jobs) {
    const sheet = await loadSheet(job);
    if (sheet) {
      sheets.push(sheet);
    }
  }
  return sheets;
}

function renderSheet(sheet: LoadedSheet, body: number, style: FrameStyle): NamedDraft[] {
  const drafts: NamedDraft[] = [];
  cellNames(sheet.job.process).forEach((animation, index) => {
    const cell = sheet.cells[index];
    if (animation === null || !cell) {
      return;
    }
    const draft = renderFrame(cell, cellScale(sheet, index, cell, body), style);
    if (!draft) {
      console.warn(`${sheet.job.id}: cell ${index + 1} (${animation}) has no pixels after scaling`);
      return;
    }
    drafts.push({ animation, sheet, draft });
  });
  const heights = drafts.map((entry) => entry.draft.albedo.height);
  console.info(
    `  ${sheet.job.id}: ${drafts.length} frames, heights ${Math.min(...heights)} to ${Math.max(...heights)}`,
  );
  return drafts;
}

function animationOf(entry: NamedDraft): AtlasAnimation {
  const { process } = entry.sheet.job;
  if (process.type !== 'sheet') {
    return { frames: [], fps: DEFAULT_FPS, loop: DEFAULT_LOOP };
  }
  return {
    frames: [],
    fps: process.fps?.[entry.animation] ?? DEFAULT_FPS,
    loop: process.loop?.[entry.animation] ?? DEFAULT_LOOP,
  };
}

function finishFrame(entry: NamedDraft, reference: AnchorProbe): SpriteFrame {
  const { process } = entry.sheet.job;
  const steady = process.type === 'sheet' ? reference : null;
  const anchor = settleAnchor(entry.draft.probe, steady, process.anchor ?? 'feet');
  const reach = process.type === 'sheet' ? process.rightEdge?.[entry.animation] : undefined;
  return {
    albedo: entry.draft.albedo,
    normal: entry.draft.normal,
    anchorX: reach === undefined ? anchor.x : entry.draft.albedo.width - reach,
    anchorY: anchor.y,
  };
}

export async function buildSpriteSet(
  setName: string,
  jobs: SpriteJob[],
): Promise<SpriteSet | null> {
  const sheets = await loadSheets(jobs);
  if (sheets.length === 0) {
    return null;
  }
  const style = setStyle(setName, sheets);
  const reference = referenceSheet(setName, sheets);
  const body = bodyScale(reference);
  console.info(`${setName}: ${style.palette.size} colours`);
  const drafts = sheets.flatMap((sheet) => renderSheet(sheet, body, frameStyle(sheet, style)));
  if (drafts.length === 0) {
    return null;
  }
  const standing = drafts.find((entry) => entry.sheet === reference) ?? drafts[0];
  const animations: Record<string, AtlasAnimation> = {};
  const frames = drafts.map((entry, index) => {
    animations[entry.animation] ??= animationOf(entry);
    animations[entry.animation].frames.push(index);
    return finishFrame(entry, standing.draft.probe);
  });
  return { name: setName, frames, animations };
}
