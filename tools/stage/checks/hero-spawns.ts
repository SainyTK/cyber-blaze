import { HERO_PHYSICS, TILE_SIZE } from '@shared/constants';
import { HERO_SPAWN_COUNT, HERO_SPAWN_RADIUS } from '../constants';
import { errorIssue, pixel } from '../issues';
import { insideHeroBounds, solidInRect, surfaceTile, tileColumn, tileRow } from '../tiles';
import type { Issue, StageContext } from '../types';

const CHECK = 'hero spawns';

export function checkHeroSpawns(context: StageContext): Issue[] {
  const issues: Issue[] = [];
  const spawns = context.def.heroSpawns;
  const core = context.def.core;
  if (spawns.length !== HERO_SPAWN_COUNT) {
    issues.push(errorIssue(CHECK, `${spawns.length} hero spawns, expected ${HERO_SPAWN_COUNT}`));
  }
  spawns.forEach((spawn, index) => {
    const label = `hero spawn ${index} at ${pixel(spawn.x, spawn.y)}`;
    const grounded =
      spawn.y % TILE_SIZE === 0 && surfaceTile(context, tileColumn(spawn.x), tileRow(spawn.y));
    if (!grounded) {
      issues.push(errorIssue(CHECK, `${label} does not stand on ground`));
    }
    const body = {
      left: spawn.x - HERO_PHYSICS.halfWidth,
      top: spawn.y - HERO_PHYSICS.height,
      right: spawn.x + HERO_PHYSICS.halfWidth,
      bottom: spawn.y,
    };
    if (solidInRect(context, body)) {
      issues.push(errorIssue(CHECK, `${label} has solid tiles inside the hero body`));
    }
    if (!insideHeroBounds(context, spawn.x)) {
      issues.push(errorIssue(CHECK, `${label} is inside the stage edge strip`));
    }
    const distance = Math.hypot(spawn.x - core.x, spawn.y - core.y);
    if (distance > HERO_SPAWN_RADIUS) {
      issues.push(
        errorIssue(
          CHECK,
          `${label} is ${distance.toFixed(0)} px from the core, the limit is ${HERO_SPAWN_RADIUS}`,
        ),
      );
    }
  });
  return issues;
}
