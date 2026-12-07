import { TILE_SIZE } from '@shared/constants';
import type { StageDef } from '@shared/types';

export interface MaterialPixels {
  albedo: ImageData;
  normal: ImageData;
}

export interface TerrainMaterials {
  wall: MaterialPixels;
  floor: MaterialPixels;
  backwall: MaterialPixels;
  trim: MaterialPixels;
}

export interface BakedTerrain {
  albedo: ImageData;
  normal: ImageData;
}

const CAP_ROWS = 5;
const SLAB_ROWS = 6;
const MAX_DEPTH = 5;

function glyphAt(rows: string[], column: number, row: number): string {
  if (row < 0 || row >= rows.length) {
    return row < 0 ? '.' : '#';
  }
  const text = rows[row];
  if (column < 0 || column >= text.length) {
    return '#';
  }
  return text[column];
}

function tileDepths(rows: string[], columns: number): Uint8Array {
  const depths = new Uint8Array(columns * rows.length).fill(MAX_DEPTH);
  for (let pass = 1; pass <= MAX_DEPTH; pass += 1) {
    for (let row = 0; row < rows.length; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        if (glyphAt(rows, column, row) !== '#') {
          depths[row * columns + column] = 0;
          continue;
        }
        if (depths[row * columns + column] < pass) {
          continue;
        }
        const exposed =
          neighbourDepth(depths, rows, columns, column - 1, row) === pass - 1 ||
          neighbourDepth(depths, rows, columns, column + 1, row) === pass - 1 ||
          neighbourDepth(depths, rows, columns, column, row - 1) === pass - 1 ||
          neighbourDepth(depths, rows, columns, column, row + 1) === pass - 1;
        if (exposed) {
          depths[row * columns + column] = pass;
        }
      }
    }
  }
  return depths;
}

function neighbourDepth(
  depths: Uint8Array,
  rows: string[],
  columns: number,
  column: number,
  row: number,
): number {
  if (row < 0) {
    return 0;
  }
  if (row >= rows.length || column < 0 || column >= columns) {
    return MAX_DEPTH;
  }
  return depths[row * columns + column];
}

function sample(material: ImageData, x: number, y: number, out: number[]): void {
  const sx = ((x % material.width) + material.width) % material.width;
  const sy = ((y % material.height) + material.height) % material.height;
  const offset = (sy * material.width + sx) * 4;
  out[0] = material.data[offset];
  out[1] = material.data[offset + 1];
  out[2] = material.data[offset + 2];
}

function latticeValue(x: number, y: number): number {
  const mixed = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return mixed - Math.floor(mixed);
}

function smoothNoise(x: number, y: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const top = latticeValue(x0, y0) * (1 - sx) + latticeValue(x0 + 1, y0) * sx;
  const bottom = latticeValue(x0, y0 + 1) * (1 - sx) + latticeValue(x0 + 1, y0 + 1) * sx;
  return top * (1 - sy) + bottom * sy;
}

export function bakeTerrain(stage: StageDef, materials: TerrainMaterials): BakedTerrain {
  const rows = stage.rows;
  const columns = rows.reduce((widest, row) => Math.max(widest, row.length), 0);
  const width = columns * TILE_SIZE;
  const height = rows.length * TILE_SIZE;
  const albedo = new ImageData(width, height);
  const normal = new ImageData(width, height);
  const depths = tileDepths(rows, columns);
  const color = [0, 0, 0];
  const deep = [0, 0, 0];
  const tilt = [0, 0, 0];
  for (let y = 0; y < height; y += 1) {
    const row = Math.floor(y / TILE_SIZE);
    const inTileY = y - row * TILE_SIZE;
    for (let x = 0; x < width; x += 1) {
      const column = Math.floor(x / TILE_SIZE);
      const inTileX = x - column * TILE_SIZE;
      const glyph = glyphAt(rows, column, row);
      const offset = (y * width + x) * 4;
      if (glyph === '#') {
        const openTop = glyphAt(rows, column, row - 1) !== '#';
        const openBottom = glyphAt(rows, column, row + 1) !== '#';
        const openLeft = glyphAt(rows, column - 1, row) !== '#';
        const openRight = glyphAt(rows, column + 1, row) !== '#';
        const fromTop = openTop ? inTileY : 99;
        const fromBottom = openBottom ? TILE_SIZE - 1 - inTileY : 99;
        const fromLeft = openLeft ? inTileX : 99;
        const fromRight = openRight ? TILE_SIZE - 1 - inTileX : 99;
        let shade = 1 - Math.min(0.42, Math.max(0, depths[row * columns + column] - 1) * 0.12);
        let normalX = 0;
        let normalY = 0;
        if (fromTop < CAP_ROWS) {
          sample(materials.floor.albedo, x, inTileY * 3, color);
          sample(materials.floor.normal, x, inTileY * 3, tilt);
          shade = fromTop === 0 ? 1.38 : fromTop === CAP_ROWS - 1 ? 0.5 : 1.08;
          normalY = fromTop < 2 ? 0.55 : 0;
        } else {
          const course = Math.floor(y / 48) * 37;
          sample(materials.wall.albedo, x + course, y, color);
          sample(materials.wall.normal, x + course, y, tilt);
          const depth = depths[row * columns + column];
          if (depth >= 3) {
            sample(materials.backwall.albedo, x, y, deep);
            const blend = depth >= 4 ? 0.7 : 0.4;
            color[0] += (deep[0] * 0.8 - color[0]) * blend;
            color[1] += (deep[1] * 0.8 - color[1]) * blend;
            color[2] += (deep[2] * 0.8 - color[2]) * blend;
          }
          shade *= 0.86 + 0.28 * smoothNoise(x / 61, y / 43);
        }
        if (fromBottom === 0 || fromLeft === 0 || fromRight === 0) {
          shade *= 0.42;
        } else if (fromBottom === 1 || fromLeft === 1 || fromRight === 1) {
          shade *= fromLeft === 1 ? 1.12 : 0.8;
        }
        if (fromLeft < 2) {
          normalX = -0.55;
        } else if (fromRight < 2) {
          normalX = 0.55;
        }
        if (fromBottom < 2) {
          normalY = -0.55;
        }
        albedo.data[offset] = Math.min(255, color[0] * shade);
        albedo.data[offset + 1] = Math.min(255, color[1] * shade);
        albedo.data[offset + 2] = Math.min(255, color[2] * shade);
        albedo.data[offset + 3] = 255;
        normal.data[offset] = Math.max(0, Math.min(255, tilt[0] + normalX * 127));
        normal.data[offset + 1] = Math.max(0, Math.min(255, tilt[1] + normalY * 127));
        normal.data[offset + 2] = 0;
        normal.data[offset + 3] = 255;
      } else if (glyph === '=' && inTileY < SLAB_ROWS) {
        const openLeft = glyphAt(rows, column - 1, row) === '.';
        const openRight = glyphAt(rows, column + 1, row) === '.';
        const atEnd = (openLeft && inTileX === 0) || (openRight && inTileX === TILE_SIZE - 1);
        sample(materials.trim.albedo, x, inTileY * 2, color);
        sample(materials.trim.normal, x, inTileY * 2, tilt);
        let shade = inTileY === 0 ? 1.4 : inTileY === SLAB_ROWS - 1 ? 0.4 : 1;
        if (atEnd) {
          shade = 0.4;
        }
        albedo.data[offset] = Math.min(255, color[0] * shade);
        albedo.data[offset + 1] = Math.min(255, color[1] * shade);
        albedo.data[offset + 2] = Math.min(255, color[2] * shade);
        albedo.data[offset + 3] = 255;
        normal.data[offset] = tilt[0];
        normal.data[offset + 1] = Math.max(
          0,
          Math.min(255, tilt[1] + (inTileY < 2 ? 70 : inTileY > 3 ? -70 : 0)),
        );
        normal.data[offset + 2] = 0;
        normal.data[offset + 3] = 255;
      } else if (glyph === ':') {
        const edge =
          (glyphAt(rows, column - 1, row) === '.' && inTileX === 0) ||
          (glyphAt(rows, column + 1, row) === '.' && inTileX === TILE_SIZE - 1) ||
          (glyphAt(rows, column, row - 1) === '.' && inTileY === 0) ||
          (glyphAt(rows, column, row + 1) === '.' && inTileY === TILE_SIZE - 1);
        sample(materials.backwall.albedo, x, y, color);
        sample(materials.backwall.normal, x, y, tilt);
        const shade = edge ? 0.3 : 0.6;
        albedo.data[offset] = color[0] * shade;
        albedo.data[offset + 1] = color[1] * shade;
        albedo.data[offset + 2] = color[2] * shade;
        albedo.data[offset + 3] = 255;
        normal.data[offset] = tilt[0];
        normal.data[offset + 1] = tilt[1];
        normal.data[offset + 2] = 0;
        normal.data[offset + 3] = 255;
      } else {
        normal.data[offset] = 128;
        normal.data[offset + 1] = 128;
      }
    }
  }
  return { albedo, normal };
}
