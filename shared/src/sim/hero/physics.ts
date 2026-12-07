import { STAGE_EDGE_MARGIN, TILE_SIZE } from '../../constants/game';
import { HERO_PHYSICS } from '../../constants/heroes';
import type { HeroState } from '../../types/hero';
import { TILE } from '../../types/stage';
import type { StageRuntime } from '../stage-runtime';
import { tileAt } from '../stage-runtime';

const SKIN = 0.01;

function columnSolid(stage: StageRuntime, column: number, top: number, bottom: number): boolean {
  const firstRow = Math.floor(top / TILE_SIZE);
  const lastRow = Math.floor((bottom - SKIN) / TILE_SIZE);
  for (let row = firstRow; row <= lastRow; row += 1) {
    if (tileAt(stage, column, row) === TILE.solid) {
      return true;
    }
  }
  return false;
}

function moveHorizontally(stage: StageRuntime, hero: HeroState): void {
  const half = HERO_PHYSICS.halfWidth;
  const top = hero.y - HERO_PHYSICS.height;
  let nextX = hero.x + hero.vx;
  if (hero.vx > 0) {
    const column = Math.floor((nextX + half) / TILE_SIZE);
    if (columnSolid(stage, column, top, hero.y)) {
      nextX = column * TILE_SIZE - half - SKIN;
      hero.vx = 0;
    }
  } else if (hero.vx < 0) {
    const column = Math.floor((nextX - half) / TILE_SIZE);
    if (columnSolid(stage, column, top, hero.y)) {
      nextX = (column + 1) * TILE_SIZE + half + SKIN;
      hero.vx = 0;
    }
  }
  hero.x = Math.min(
    stage.width - half - STAGE_EDGE_MARGIN,
    Math.max(half + STAGE_EDGE_MARGIN, nextX),
  );
}

function landingRow(
  stage: StageRuntime,
  hero: HeroState,
  previousBottom: number,
  nextBottom: number,
): number {
  const half = HERO_PHYSICS.halfWidth;
  const firstColumn = Math.floor((hero.x - half) / TILE_SIZE);
  const lastColumn = Math.floor((hero.x + half - SKIN) / TILE_SIZE);
  const firstRow = Math.floor(previousBottom / TILE_SIZE);
  const lastRow = Math.floor(nextBottom / TILE_SIZE);
  for (let row = firstRow; row <= lastRow; row += 1) {
    const rowTop = row * TILE_SIZE;
    if (rowTop < previousBottom - SKIN * 2 || rowTop > nextBottom) {
      continue;
    }
    for (let column = firstColumn; column <= lastColumn; column += 1) {
      const tile = tileAt(stage, column, row);
      if (tile === TILE.solid) {
        return row;
      }
      if (tile === TILE.oneWay && hero.dropThrough === 0) {
        return row;
      }
    }
  }
  return -1;
}

function moveVertically(stage: StageRuntime, hero: HeroState): void {
  const half = HERO_PHYSICS.halfWidth;
  hero.grounded = false;
  if (hero.vy >= 0) {
    const nextBottom = hero.y + hero.vy;
    const row = landingRow(stage, hero, hero.y, nextBottom);
    if (row >= 0) {
      hero.y = row * TILE_SIZE;
      hero.vy = 0;
      hero.grounded = true;
      return;
    }
    hero.y = Math.min(nextBottom, stage.height + 64);
    return;
  }
  const nextTop = hero.y + hero.vy - HERO_PHYSICS.height;
  const row = Math.floor(nextTop / TILE_SIZE);
  const firstColumn = Math.floor((hero.x - half) / TILE_SIZE);
  const lastColumn = Math.floor((hero.x + half - SKIN) / TILE_SIZE);
  for (let column = firstColumn; column <= lastColumn; column += 1) {
    if (tileAt(stage, column, row) === TILE.solid) {
      hero.y = (row + 1) * TILE_SIZE + HERO_PHYSICS.height + SKIN;
      hero.vy = 0;
      return;
    }
  }
  hero.y += hero.vy;
}

function wallSide(stage: StageRuntime, hero: HeroState, side: -1 | 1): boolean {
  const probeX = hero.x + side * (HERO_PHYSICS.halfWidth + 1.5);
  const column = Math.floor(probeX / TILE_SIZE);
  const upperRow = Math.floor((hero.y - HERO_PHYSICS.height * 0.8) / TILE_SIZE);
  const lowerRow = Math.floor((hero.y - HERO_PHYSICS.height * 0.3) / TILE_SIZE);
  return (
    tileAt(stage, column, upperRow) === TILE.solid && tileAt(stage, column, lowerRow) === TILE.solid
  );
}

export function moveHero(stage: StageRuntime, hero: HeroState): void {
  moveHorizontally(stage, hero);
  moveVertically(stage, hero);
  if (wallSide(stage, hero, 1)) {
    hero.wallDir = 1;
  } else if (wallSide(stage, hero, -1)) {
    hero.wallDir = -1;
  } else {
    hero.wallDir = 0;
  }
}

export function standingOnOneWay(stage: StageRuntime, hero: HeroState): boolean {
  if (!hero.grounded) {
    return false;
  }
  const row = Math.floor((hero.y + 1) / TILE_SIZE);
  const half = HERO_PHYSICS.halfWidth;
  const firstColumn = Math.floor((hero.x - half) / TILE_SIZE);
  const lastColumn = Math.floor((hero.x + half - SKIN) / TILE_SIZE);
  for (let column = firstColumn; column <= lastColumn; column += 1) {
    if (tileAt(stage, column, row) === TILE.solid) {
      return false;
    }
  }
  return true;
}
