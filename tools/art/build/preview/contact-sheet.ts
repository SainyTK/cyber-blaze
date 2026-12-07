import { PREVIEW } from '../constants';
import { createRaster } from '../pixel';
import type { Raster, SpriteFrame, SpriteSet } from '../types';
import { drawText, TEXT_HEIGHT, textWidth } from './font';

const BACKDROP = [38, 42, 52] as const;
const LABEL_GAP = 6;

interface Group {
  name: string;
  frames: SpriteFrame[];
  left: number;
  right: number;
  up: number;
  down: number;
  width: number;
}

interface Row {
  groups: Group[];
  up: number;
  down: number;
  width: number;
}

function measureGroup(name: string, frames: SpriteFrame[]): Group {
  const left = Math.max(...frames.map((frame) => frame.anchorX));
  const right = Math.max(...frames.map((frame) => frame.albedo.width - frame.anchorX));
  const up = Math.max(...frames.map((frame) => frame.anchorY));
  const down = Math.max(...frames.map((frame) => frame.albedo.height - frame.anchorY));
  const slots = frames.length * (left + right + PREVIEW.framePadding * 2);
  const label = Math.ceil(textWidth(name, PREVIEW.labelScale) / PREVIEW.scale);
  return { name, frames, left, right, up, down, width: Math.max(slots, label) };
}

function layoutRows(groups: Group[]): Row[] {
  const rows: Row[] = [];
  for (const group of groups) {
    const last = rows[rows.length - 1];
    if (last && last.width + PREVIEW.groupGap + group.width <= PREVIEW.maxWidth) {
      last.groups.push(group);
      last.width += PREVIEW.groupGap + group.width;
      last.up = Math.max(last.up, group.up);
      last.down = Math.max(last.down, group.down);
      continue;
    }
    rows.push({ groups: [group], up: group.up, down: group.down, width: group.width });
  }
  return rows;
}

function fillRect(
  sheet: Raster,
  x: number,
  y: number,
  width: number,
  height: number,
  colorAt: (column: number, row: number) => readonly number[],
): void {
  for (let row = Math.max(0, y); row < Math.min(sheet.height, y + height); row++) {
    for (let column = Math.max(0, x); column < Math.min(sheet.width, x + width); column++) {
      const color = colorAt(column - x, row - y);
      const offset = (row * sheet.width + column) * 4;
      sheet.data[offset] = color[0];
      sheet.data[offset + 1] = color[1];
      sheet.data[offset + 2] = color[2];
      sheet.data[offset + 3] = 255;
    }
  }
}

function checkerColor(column: number, row: number): readonly number[] {
  const cell = PREVIEW.checkerSize * PREVIEW.scale;
  const light = (Math.floor(column / cell) + Math.floor(row / cell)) % 2 === 0;
  const shade = light ? PREVIEW.checkerLight : PREVIEW.checkerDark;
  return [shade, shade, shade];
}

function drawFrame(sheet: Raster, image: Raster, x: number, y: number): void {
  for (let row = 0; row < image.height; row++) {
    for (let column = 0; column < image.width; column++) {
      const offset = (row * image.width + column) * 4;
      if (image.data[offset + 3] === 0) {
        continue;
      }
      const color = [image.data[offset], image.data[offset + 1], image.data[offset + 2]];
      fillRect(
        sheet,
        x + column * PREVIEW.scale,
        y + row * PREVIEW.scale,
        PREVIEW.scale,
        PREVIEW.scale,
        () => color,
      );
    }
  }
}

function rowHeight(row: Row): number {
  return (
    (row.up + row.down + PREVIEW.framePadding * 2) * PREVIEW.scale +
    LABEL_GAP * 2 +
    TEXT_HEIGHT * PREVIEW.labelScale
  );
}

function drawGroup(
  sheet: Raster,
  group: Group,
  row: Row,
  x: number,
  y: number,
  view: (frame: SpriteFrame) => Raster,
): void {
  const slotWidth = (group.left + group.right + PREVIEW.framePadding * 2) * PREVIEW.scale;
  const areaHeight = (row.up + row.down + PREVIEW.framePadding * 2) * PREVIEW.scale;
  const baseline = y + (row.up + PREVIEW.framePadding) * PREVIEW.scale;
  fillRect(sheet, x, y, group.width * PREVIEW.scale, areaHeight, checkerColor);
  group.frames.forEach((frame, index) => {
    const slotX = x + index * slotWidth;
    const anchorX = slotX + (group.left + PREVIEW.framePadding) * PREVIEW.scale;
    drawFrame(
      sheet,
      view(frame),
      anchorX - frame.anchorX * PREVIEW.scale,
      baseline - frame.anchorY * PREVIEW.scale,
    );
    fillRect(sheet, slotX + PREVIEW.scale, baseline, slotWidth - PREVIEW.scale * 2, 1, () => [
      ...PREVIEW.anchorLine,
    ]);
    fillRect(sheet, anchorX, baseline - PREVIEW.scale * 2, 1, PREVIEW.scale * 4, () => [
      ...PREVIEW.anchorLine,
    ]);
  });
  drawText(sheet, group.name, x, y + areaHeight + LABEL_GAP, PREVIEW.labelScale, PREVIEW.label);
}

export function renderContactSheet(set: SpriteSet, view: (frame: SpriteFrame) => Raster): Raster {
  const groups = Object.entries(set.animations).map(([name, animation]) =>
    measureGroup(
      name,
      animation.frames.map((index) => set.frames[index]),
    ),
  );
  const rows = layoutRows(groups);
  const margin = PREVIEW.groupGap * PREVIEW.scale;
  const width = Math.max(...rows.map((row) => row.width)) * PREVIEW.scale + margin * 2;
  const height = rows.reduce((total, row) => total + rowHeight(row), 0) + margin * 2;
  const sheet = createRaster(width, height);
  fillRect(sheet, 0, 0, width, height, () => BACKDROP);
  let y = margin;
  for (const row of rows) {
    let x = margin;
    for (const group of row.groups) {
      drawGroup(sheet, group, row, x, y, view);
      x += (group.width + PREVIEW.groupGap) * PREVIEW.scale;
    }
    y += rowHeight(row);
  }
  return sheet;
}
