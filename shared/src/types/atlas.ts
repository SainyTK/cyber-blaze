export interface AtlasFrame {
  page: number;
  x: number;
  y: number;
  w: number;
  h: number;
  anchorX: number;
  anchorY: number;
}

export interface AtlasAnimation {
  frames: number[];
  fps: number;
  loop: boolean;
}

export interface AtlasSpriteSet {
  frames: AtlasFrame[];
  animations: Record<string, AtlasAnimation>;
}

export interface AtlasPage {
  albedo: string;
  normal: string;
  width: number;
  height: number;
}

export interface AtlasManifest {
  pages: AtlasPage[];
  sets: Record<string, AtlasSpriteSet>;
}

export const HERO_ANIMATIONS = [
  'idle',
  'run',
  'dash',
  'jump',
  'fall',
  'wallSlide',
  'wallJump',
  'attack1',
  'attack2',
  'attack3',
  'airSlash',
  'dashSlash',
  'charge',
  'shoot',
  'skill1',
  'skill2',
  'hurt',
  'down',
  'victory',
] as const;
export type HeroAnimation = (typeof HERO_ANIMATIONS)[number];

export const ENEMY_ANIMATIONS = ['move', 'attack', 'hurt'] as const;
export type EnemyAnimation = (typeof ENEMY_ANIMATIONS)[number];

export const BOSS_ANIMATIONS = [
  'idle',
  'move',
  'windupA',
  'strikeA',
  'windupB',
  'strikeB',
  'stagger',
  'roar',
] as const;
export type BossAnimation = (typeof BOSS_ANIMATIONS)[number];

export const TURRET_PARTS = ['base1', 'head1', 'base2', 'head2', 'base3', 'head3'] as const;
export type TurretPart = (typeof TURRET_PARTS)[number];
