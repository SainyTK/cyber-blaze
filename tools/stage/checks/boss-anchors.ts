import type { BossDef } from '@shared/constants';
import { BOSSES, STAGE_BOSSES, TILE_SIZE } from '@shared/constants';
import { BOSS_CORE_DISTANCE, BOSS_EDGE_DISTANCE, BOSS_HOVER_BOB } from '../constants';
import { errorIssue, pixel, warningIssue } from '../issues';
import { formatRanges } from '../ranges';
import { solidInRect, solidTile, tileColumn } from '../tiles';
import type { Issue, StageContext } from '../types';

const CHECK = 'boss anchors';

interface Anchor {
  x: number;
  y: number;
}

function checkWalkingGround(
  context: StageContext,
  boss: BossDef,
  anchor: Anchor,
  label: string,
): Issue[] {
  const issues: Issue[] = [];
  const span = boss.roamRadius + boss.halfWidth;
  if (anchor.y % TILE_SIZE !== 0) {
    return [errorIssue(CHECK, `${label} is not on a tile top`)];
  }
  const row = anchor.y / TILE_SIZE;
  const missing: number[] = [];
  const lastColumn = tileColumn(anchor.x + span - 0.01);
  for (let column = tileColumn(anchor.x - span); column <= lastColumn; column += 1) {
    if (!solidTile(context, column, row)) {
      missing.push(column);
    }
  }
  if (missing.length > 0) {
    issues.push(
      errorIssue(CHECK, `${label} has no solid ground at columns ${formatRanges(missing)}`),
    );
  }
  const body = {
    left: anchor.x - span,
    top: anchor.y - boss.height,
    right: anchor.x + span,
    bottom: anchor.y,
  };
  if (solidInRect(context, body)) {
    issues.push(
      errorIssue(CHECK, `${label} has solid tiles inside the ${boss.height} px body volume`),
    );
  }
  return issues;
}

function checkFlightBand(
  context: StageContext,
  boss: BossDef,
  anchor: Anchor,
  label: string,
): Issue[] {
  const span = boss.roamRadius + boss.halfWidth;
  const band = {
    left: anchor.x - span,
    top: anchor.y - boss.hover - boss.height - BOSS_HOVER_BOB,
    right: anchor.x + span,
    bottom: anchor.y - boss.hover + BOSS_HOVER_BOB,
  };
  if (solidInRect(context, band)) {
    return [errorIssue(CHECK, `${label} has solid tiles inside the flight band`)];
  }
  return [];
}

function checkAnchor(context: StageContext, boss: BossDef, anchor: Anchor): Issue[] {
  const issues: Issue[] = [];
  const label = `${boss.id} anchor at ${pixel(anchor.x, anchor.y)}`;
  const span = boss.roamRadius + boss.halfWidth;
  const core = context.def.core;
  if (
    anchor.x - span < BOSS_EDGE_DISTANCE ||
    anchor.x + span > context.width - BOSS_EDGE_DISTANCE
  ) {
    issues.push(
      errorIssue(
        CHECK,
        `${label} roams ${span} px each way and comes within ${BOSS_EDGE_DISTANCE} px of a stage edge`,
      ),
    );
  }
  const coreDistance = Math.hypot(anchor.x - core.x, anchor.y - core.y);
  if (coreDistance < BOSS_CORE_DISTANCE) {
    issues.push(
      errorIssue(
        CHECK,
        `${label} is ${coreDistance.toFixed(0)} px from the core, the minimum is ${BOSS_CORE_DISTANCE}`,
      ),
    );
  }
  if (boss.hover > 0) {
    issues.push(...checkFlightBand(context, boss, anchor, label));
  } else {
    issues.push(...checkWalkingGround(context, boss, anchor, label));
  }
  return issues;
}

export function checkBossAnchors(context: StageContext): Issue[] {
  const def = context.def;
  const bosses = STAGE_BOSSES[def.id];
  const issues = [
    ...checkAnchor(context, BOSSES[bosses.mid], def.midBossAnchor),
    ...checkAnchor(context, BOSSES[bosses.boss], def.bossAnchor),
  ];
  const facingApart =
    (def.midBossAnchor.x - def.core.x) * (def.bossAnchor.x - def.core.x) +
    (def.midBossAnchor.y - def.core.y) * (def.bossAnchor.y - def.core.y);
  if (facingApart >= 0) {
    issues.push(warningIssue(CHECK, 'the two boss anchors are on the same side of the core'));
  }
  return issues;
}
