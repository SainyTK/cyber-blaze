export const GRID_LIMIT = { columns: 128, rows: 48 } as const;
export const KNOWN_GLYPHS = ['.', '#', '=', ':'] as const;

export const LANE_SAMPLE_STEP = 2;
export const LANE_HEADROOM_TILES = 3;
export const LANE_MIN_SEGMENT = 24;
export const LANE_SHARE_DISTANCE = 8;
export const LANE_SHARE_LENGTH = 24;
export const AIR_CLEARANCE = 10;
export const CRAWL_PROBE = 1;
export const CRAWL_END_INSET = 2;
export const SLOWEST_ENTRY_SECONDS = 20;

export const CORE_REACH = { horizontal: 44, above: 90 } as const;
export const CORE_HEADROOM = 96;
export const CORE_HALF_WIDTH = 16;

export const SOCKET_LIMIT = { min: 12, max: 20 } as const;
export const SOCKET_SPACING = 40;
export const SOCKET_EDGE_DISTANCE = 60;
export const SOCKET_LANE_DISTANCE = 96;

export const HERO_SPAWN_COUNT = 4;
export const HERO_SPAWN_RADIUS = 120;

export const BOSS_EDGE_DISTANCE = 60;
export const BOSS_CORE_DISTANCE = 260;
export const BOSS_HOVER_BOB = 5;

export const WAVE_LIMIT = { min: 8, max: 10 } as const;
export const WAVE_DIP_FACTOR = 0.8;
export const BOSS_PAR_SECONDS = 90;
export const PAR_TOLERANCE = 0.1;

export const REACH = {
  jumpRise: 4,
  wallKickRise: 3,
  jumpSpan: 6,
  bodyTiles: 3,
} as const;

export const MAP_GLYPH = {
  core: 'C',
  heroSpawn: 'H',
  bossAnchor: 'B',
  midBossAnchor: 'M',
  prop: 'p',
  socketFloor: '^',
  socketCeiling: 'v',
  socketWallLeft: '>',
  socketWallRight: '<',
} as const;
export const MAP_LANE_GLYPHS = '0123456789abcdefghijk';
