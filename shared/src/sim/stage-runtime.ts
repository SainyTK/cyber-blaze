import { TILE_SIZE } from '../constants/game';
import type { LaneDef, LaneKind, LaneLink, StageDef, TileKind } from '../types/stage';
import { TILE, TILE_GLYPH } from '../types/stage';

export interface LaneSegment {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  start: number;
  length: number;
  link: LaneLink;
  normalX: number;
  normalY: number;
  hopHeight: number;
}

export interface LanePath {
  kind: LaneKind;
  segments: LaneSegment[];
  length: number;
}

export interface LanePosition {
  x: number;
  y: number;
  dirX: number;
  dirY: number;
  angle: number;
  link: LaneLink;
}

export interface StageRuntime {
  def: StageDef;
  columns: number;
  rows: number;
  width: number;
  height: number;
  tiles: Uint8Array;
  lanes: LanePath[];
  socketLaneDistance: number[];
}

function defaultLink(kind: LaneKind): LaneLink {
  if (kind === 'air') {
    return 'fly';
  }
  if (kind === 'crawl') {
    return 'crawl';
  }
  return 'walk';
}

function crawlNormal(
  dx: number,
  dy: number,
  solidAt: (x: number, y: number) => boolean,
  mx: number,
  my: number,
) {
  const length = Math.hypot(dx, dy) || 1;
  const leftX = dy / length;
  const leftY = -dx / length;
  const probe = 6;
  if (solidAt(mx - leftX * probe, my - leftY * probe)) {
    return { x: leftX, y: leftY };
  }
  return { x: -leftX, y: -leftY };
}

function buildLane(def: LaneDef, solidAt: (x: number, y: number) => boolean): LanePath {
  const segments: LaneSegment[] = [];
  let cursor = 0;
  for (let index = 0; index < def.points.length - 1; index += 1) {
    const from = def.points[index];
    const to = def.points[index + 1];
    const link = from.link ?? defaultLink(def.kind);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const straight = Math.hypot(dx, dy);
    const length =
      link === 'hop' || link === 'drop' ? Math.max(Math.abs(dx), Math.abs(dy) * 0.7, 12) : straight;
    let normalX = 0;
    let normalY = -1;
    if (link === 'crawl') {
      const normal = crawlNormal(dx, dy, solidAt, (from.x + to.x) / 2, (from.y + to.y) / 2);
      normalX = normal.x;
      normalY = normal.y;
    }
    segments.push({
      x0: from.x,
      y0: from.y,
      x1: to.x,
      y1: to.y,
      start: cursor,
      length: Math.max(length, 1),
      link,
      normalX,
      normalY,
      hopHeight: link === 'hop' ? Math.max(18, Math.abs(dy) * 0.35 + 14) : 0,
    });
    cursor += Math.max(length, 1);
  }
  return { kind: def.kind, segments, length: cursor };
}

export function lanePosition(path: LanePath, distance: number, out: LanePosition): LanePosition {
  const segments = path.segments;
  let segment = segments[segments.length - 1];
  for (let index = 0; index < segments.length; index += 1) {
    const candidate = segments[index];
    if (distance < candidate.start + candidate.length) {
      segment = candidate;
      break;
    }
  }
  const t = Math.min(1, Math.max(0, (distance - segment.start) / segment.length));
  const dx = segment.x1 - segment.x0;
  const dy = segment.y1 - segment.y0;
  out.x = segment.x0 + dx * t;
  if (segment.link === 'hop') {
    out.y = segment.y0 + dy * t - 4 * segment.hopHeight * t * (1 - t);
  } else if (segment.link === 'drop') {
    out.y = segment.y0 + dy * t * t;
  } else {
    out.y = segment.y0 + dy * t;
  }
  const length = Math.hypot(dx, dy) || 1;
  out.dirX = dx / length;
  out.dirY = dy / length;
  out.angle = Math.atan2(segment.normalX, -segment.normalY);
  out.link = segment.link;
  return out;
}

export function nearestLaneDistance(path: LanePath, x: number, y: number): number {
  let best = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const segment of path.segments) {
    const dx = segment.x1 - segment.x0;
    const dy = segment.y1 - segment.y0;
    const lengthSquared = dx * dx + dy * dy || 1;
    const t = Math.min(
      1,
      Math.max(0, ((x - segment.x0) * dx + (y - segment.y0) * dy) / lengthSquared),
    );
    const px = segment.x0 + dx * t;
    const py = segment.y0 + dy * t;
    const distance = (px - x) * (px - x) + (py - y) * (py - y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = segment.start + segment.length * t;
    }
  }
  return best;
}

export function createStageRuntime(def: StageDef): StageRuntime {
  const rows = def.rows.length;
  const columns = def.rows.reduce((widest, row) => Math.max(widest, row.length), 0);
  const tiles = new Uint8Array(columns * rows);
  for (let row = 0; row < rows; row += 1) {
    const text = def.rows[row];
    for (let column = 0; column < columns; column += 1) {
      tiles[row * columns + column] = TILE_GLYPH[text[column] ?? '.'] ?? TILE.empty;
    }
  }
  const solidAt = (x: number, y: number): boolean => {
    const column = Math.floor(x / TILE_SIZE);
    const row = Math.floor(y / TILE_SIZE);
    if (column < 0 || column >= columns || row < 0 || row >= rows) {
      return true;
    }
    return tiles[row * columns + column] === TILE.solid;
  };
  const lanes = def.lanes.map((lane) => buildLane(lane, solidAt));
  const socketLaneDistance = def.sockets.map((socket) =>
    nearestLaneDistance(lanes[socket.lane], socket.x, socket.y),
  );
  return {
    def,
    columns,
    rows,
    width: columns * TILE_SIZE,
    height: rows * TILE_SIZE,
    tiles,
    lanes,
    socketLaneDistance,
  };
}

export function tileAt(stage: StageRuntime, column: number, row: number): TileKind {
  if (column < 0 || column >= stage.columns || row >= stage.rows) {
    return TILE.solid;
  }
  if (row < 0) {
    return TILE.empty;
  }
  return stage.tiles[row * stage.columns + column] as TileKind;
}

export function solidAtPoint(stage: StageRuntime, x: number, y: number): boolean {
  return tileAt(stage, Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE)) === TILE.solid;
}

export function lineOfSight(
  stage: StageRuntime,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): boolean {
  const dx = bx - ax;
  const dy = by - ay;
  const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / (TILE_SIZE / 2));
  for (let step = 1; step < steps; step += 1) {
    const t = step / steps;
    if (solidAtPoint(stage, ax + dx * t, ay + dy * t)) {
      return false;
    }
  }
  return true;
}
