export const RANK_LETTERS = ['S', 'A', 'B', 'C', 'D'] as const;
export type RankLetter = (typeof RANK_LETTERS)[number];

export const RANK_WEIGHTS = {
  time: 25,
  damage: 20,
  core: 30,
  kills: 25,
} as const;

export const RANK_THRESHOLDS: Record<RankLetter, number> = {
  S: 92,
  A: 80,
  B: 66,
  C: 50,
  D: 0,
};

export const RANK_SKILL_POINTS: Record<RankLetter, number> = {
  S: 5,
  A: 4,
  B: 3,
  C: 2,
  D: 2,
};

export const RANK_DAMAGE_BUDGET_PER_HERO = 260;
