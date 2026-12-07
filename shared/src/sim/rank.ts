import { TICK_RATE } from '../constants/game';
import {
  RANK_DAMAGE_BUDGET_PER_HERO,
  RANK_LETTERS,
  RANK_SKILL_POINTS,
  RANK_THRESHOLDS,
  RANK_WEIGHTS,
  type RankLetter,
} from '../constants/rank';
import type { RankResult } from '../types/events';
import { clamp } from '../utils/math';
import type { World } from './world';

export function letterForScore(score: number): RankLetter {
  for (const letter of RANK_LETTERS) {
    if (score >= RANK_THRESHOLDS[letter]) {
      return letter;
    }
  }
  return 'D';
}

export function computeRank(world: World): RankResult {
  const clearSeconds = (world.stats.endTick - world.stats.startTick) / TICK_RATE;
  const parSeconds = world.stage.def.parTimeSeconds;
  const damageTaken = world.heroStats.reduce((total, stats) => total + stats.damageTaken, 0);
  const coreHpFraction = world.coreHp / world.coreMaxHp;
  const faced = world.stats.enemiesDestroyed + world.stats.enemiesLeaked;
  const timeFraction = clamp(1 - Math.max(0, clearSeconds - parSeconds) / parSeconds, 0, 1);
  const damageFraction = clamp(
    1 - damageTaken / (RANK_DAMAGE_BUDGET_PER_HERO * world.playerCount),
    0,
    1,
  );
  const killFraction = faced > 0 ? world.stats.enemiesDestroyed / faced : 1;
  const timeScore = timeFraction * RANK_WEIGHTS.time;
  const damageScore = damageFraction * RANK_WEIGHTS.damage;
  const coreScore = coreHpFraction * RANK_WEIGHTS.core;
  const killScore = killFraction * RANK_WEIGHTS.kills;
  const score = Math.round(timeScore + damageScore + coreScore + killScore);
  const letter = letterForScore(score);
  return {
    letter,
    score,
    timeScore: Math.round(timeScore),
    damageScore: Math.round(damageScore),
    coreScore: Math.round(coreScore),
    killScore: Math.round(killScore),
    clearSeconds,
    parSeconds,
    damageTaken: Math.round(damageTaken),
    coreHpFraction,
    enemiesDestroyed: world.stats.enemiesDestroyed,
    enemiesTotal: faced,
    skillPoints: RANK_SKILL_POINTS[letter],
    heroStats: world.heroStats.map((stats) => ({ ...stats })),
  };
}
