import { BUILD_REACH, HERO_PHYSICS, TILE_SIZE } from '@shared/constants';
import type { SocketDef } from '@shared/types';
import { errorIssue, pixel } from '../issues';
import { formatRanges } from '../ranges';
import type { HeroReach } from '../reach';
import { columnOpenToHeroes, floodHeroReach } from '../reach';
import type { Issue, StageContext } from '../types';
import { walkColumns } from '../walk-columns';

const CHECK = 'reachability';

function socketInBuildReach(reach: HeroReach, socket: SocketDef): boolean {
  return reach.cells.some((cell) => {
    const heroX = cell.column * TILE_SIZE + TILE_SIZE / 2;
    const heroY = (cell.row + 1) * TILE_SIZE - HERO_PHYSICS.height * 0.5;
    return Math.hypot(heroX - socket.x, heroY - socket.y) <= BUILD_REACH;
  });
}

function checkSocketReach(context: StageContext, reach: HeroReach): Issue[] {
  const issues: Issue[] = [];
  context.def.sockets.forEach((socket, index) => {
    if (!socketInBuildReach(reach, socket)) {
      issues.push(
        errorIssue(
          CHECK,
          `socket ${index} (${socket.mount}) at ${pixel(socket.x, socket.y)} is beyond build reach of every place a hero can stand`,
        ),
      );
    }
  });
  return issues;
}

function checkWalkReach(context: StageContext, reach: HeroReach): Issue[] {
  const issues: Issue[] = [];
  context.runtime.lanes.forEach((path, laneIndex) => {
    path.segments.forEach((segment, segmentIndex) => {
      if (segment.link !== 'walk' || segment.y0 !== segment.y1) {
        return;
      }
      const row = Math.floor(segment.y0 / TILE_SIZE) - 1;
      const unreachable = walkColumns(context, segment).filter(
        (column) => columnOpenToHeroes(context, column) && !reach.canStandAt(column, row),
      );
      if (unreachable.length > 0) {
        issues.push(
          errorIssue(
            CHECK,
            `lane ${laneIndex} segment ${segmentIndex} walk at y=${segment.y0} cannot be reached by heroes at columns ${formatRanges(unreachable)}`,
          ),
        );
      }
    });
  });
  return issues;
}

export function checkReachability(context: StageContext): Issue[] {
  const reach = floodHeroReach(context);
  if (reach.cells.length === 0) {
    return [errorIssue(CHECK, 'no hero spawn stands on reachable ground')];
  }
  return [...checkSocketReach(context, reach), ...checkWalkReach(context, reach)];
}
