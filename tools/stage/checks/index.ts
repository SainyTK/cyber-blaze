import type { Issue, StageCheck, StageContext } from '../types';
import { checkAirLanes } from './air-lanes';
import { checkBossAnchors } from './boss-anchors';
import { checkCore } from './core';
import { checkCrawlLanes } from './crawl-lanes';
import { checkGrid } from './grid';
import { checkGroundLanes } from './ground-lanes';
import { checkHeroSpawns } from './hero-spawns';
import { checkLaneOverlap } from './lane-overlap';
import { checkLaneShape } from './lane-shape';
import { checkParTime } from './par-time';
import { checkProps } from './props';
import { checkReachability } from './reachability';
import { checkSockets } from './sockets';
import { checkWaves } from './waves';

const STAGE_CHECKS: StageCheck[] = [
  checkGrid,
  checkLaneShape,
  checkGroundLanes,
  checkAirLanes,
  checkCrawlLanes,
  checkLaneOverlap,
  checkSockets,
  checkHeroSpawns,
  checkCore,
  checkBossAnchors,
  checkWaves,
  checkParTime,
  checkProps,
  checkReachability,
];

export function runStageChecks(context: StageContext): Issue[] {
  return STAGE_CHECKS.flatMap((check) => check(context));
}
