import type { LanePosition } from '@shared/sim';
import { lanePosition, nearestLaneDistance } from '@shared/sim';
import type { SocketDef } from '@shared/types';
import {
  SOCKET_EDGE_DISTANCE,
  SOCKET_LANE_DISTANCE,
  SOCKET_LIMIT,
  SOCKET_SPACING,
} from '../constants';
import { errorIssue, pixel, warningIssue } from '../issues';
import { emptyAtPixel, solidAtPixel, surfaceTile, tileColumn, tileRow } from '../tiles';
import type { Issue, StageContext } from '../types';

const CHECK = 'sockets';

function mountFault(context: StageContext, socket: SocketDef): string | null {
  const { x, y } = socket;
  switch (socket.mount) {
    case 'floor': {
      if (!surfaceTile(context, tileColumn(x), tileRow(y))) {
        return 'has no solid or one-way tile directly below';
      }
      return emptyAtPixel(context, x, y - 1) ? null : 'has no empty space above';
    }
    case 'ceiling': {
      if (!solidAtPixel(context, x, y - 1)) {
        return 'has no solid tile directly above';
      }
      return emptyAtPixel(context, x, y) ? null : 'has no empty space below';
    }
    case 'wallLeft': {
      if (!solidAtPixel(context, x - 1, y)) {
        return 'has no solid tile directly to the left';
      }
      return emptyAtPixel(context, x, y) ? null : 'has no empty space to the right';
    }
    case 'wallRight': {
      if (!solidAtPixel(context, x, y)) {
        return 'has no solid tile directly to the right';
      }
      return emptyAtPixel(context, x - 1, y) ? null : 'has no empty space to the left';
    }
  }
}

function laneGap(context: StageContext, socket: SocketDef): number {
  const path = context.runtime.lanes[socket.lane];
  const scratch: LanePosition = { x: 0, y: 0, dirX: 1, dirY: 0, angle: 0, link: 'walk' };
  lanePosition(path, nearestLaneDistance(path, socket.x, socket.y), scratch);
  return Math.hypot(scratch.x - socket.x, scratch.y - socket.y);
}

export function checkSockets(context: StageContext): Issue[] {
  const issues: Issue[] = [];
  const sockets = context.def.sockets;
  if (sockets.length < SOCKET_LIMIT.min || sockets.length > SOCKET_LIMIT.max) {
    issues.push(
      errorIssue(
        CHECK,
        `${sockets.length} sockets, expected ${SOCKET_LIMIT.min} to ${SOCKET_LIMIT.max}`,
      ),
    );
  }
  sockets.forEach((socket, index) => {
    const label = `socket ${index} (${socket.mount}) at ${pixel(socket.x, socket.y)}`;
    const fault = mountFault(context, socket);
    if (fault) {
      issues.push(errorIssue(CHECK, `${label} ${fault}`));
    }
    if (socket.x < SOCKET_EDGE_DISTANCE || socket.x > context.width - SOCKET_EDGE_DISTANCE) {
      issues.push(
        errorIssue(CHECK, `${label} is within ${SOCKET_EDGE_DISTANCE} px of a stage edge`),
      );
    }
    if (socket.lane < 0 || socket.lane >= context.runtime.lanes.length) {
      issues.push(errorIssue(CHECK, `${label} names lane ${socket.lane}, which does not exist`));
    } else {
      const gap = laneGap(context, socket);
      if (gap > SOCKET_LANE_DISTANCE) {
        issues.push(
          warningIssue(
            CHECK,
            `${label} is ${gap.toFixed(0)} px from lane ${socket.lane}, more than ${SOCKET_LANE_DISTANCE}`,
          ),
        );
      }
    }
    for (let other = index + 1; other < sockets.length; other += 1) {
      const spacing = Math.hypot(sockets[other].x - socket.x, sockets[other].y - socket.y);
      if (spacing < SOCKET_SPACING) {
        issues.push(
          errorIssue(
            CHECK,
            `${label} is ${spacing.toFixed(0)} px from socket ${other}, the minimum is ${SOCKET_SPACING}`,
          ),
        );
      }
    }
  });
  return issues;
}
