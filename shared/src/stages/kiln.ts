import type { StageDef } from '../types/stage';
import { createGrid, fill, gridRows, group, point, socket } from './builder';

const COLUMNS = 128;
const ROWS = 30;
const AIR_CRUISE = 100;
const TOWER_TOP = 144;
const RAMPART = 288;
const RAMPART_UNDERSIDE = 304;
const GATE_LINTEL = 368;
const DAIS = 384;
const GROUND = 416;
const CORE_X = 1024;

const LANE = {
  lowLeft: 0,
  lowRight: 1,
  highLeft: 2,
  highRight: 3,
  airLeft: 4,
  airRight: 5,
  crawlLeft: 6,
  crawlRight: 7,
} as const;

const grid = createGrid(COLUMNS, ROWS);
fill(grid, 6, 19, 2, 7, ':');
fill(grid, 20, 19, 2, 7, ':');
fill(grid, 32, 19, 2, 7, ':');
fill(grid, 96, 19, 2, 7, ':');
fill(grid, 112, 19, 2, 7, ':');
fill(grid, 122, 19, 2, 7, ':');
fill(grid, 55, 10, 18, 2, ':');
fill(grid, 55, 12, 2, 14, ':');
fill(grid, 71, 12, 2, 14, ':');
fill(grid, 20, 15, 2, 3, ':');
fill(grid, 28, 15, 2, 3, ':');
fill(grid, 0, 26, COLUMNS, 4, '#');
fill(grid, 58, 24, 12, 2, '#');
fill(grid, 0, 18, 53, 1, '#');
fill(grid, 75, 18, 53, 1, '#');
fill(grid, 44, 9, 2, 6, '#');
fill(grid, 44, 19, 2, 4, '#');
fill(grid, 82, 9, 2, 6, '#');
fill(grid, 82, 19, 2, 4, '#');
fill(grid, 53, 22, 4, 1, '=');
fill(grid, 71, 22, 4, 1, '=');
fill(grid, 3, 22, 6, 1, '=');
fill(grid, 94, 22, 8, 1, '=');
fill(grid, 110, 22, 7, 1, '=');
fill(grid, 53, 14, 5, 1, '=');
fill(grid, 70, 14, 5, 1, '=');
fill(grid, 18, 14, 13, 1, '=');

export const KILN: StageDef = {
  id: 'kiln',
  index: 5,
  name: 'THE KILN',
  subtitle: 'The burning citadel',
  briefing:
    'The crawler has reached the foundry citadel where the Castborn are forged. Hold the Hearth Core on the dais until the furnaces go dark.',
  rows: gridRows(grid),
  lanes: [
    {
      kind: 'ground',
      points: [
        point(-24, GROUND),
        point(904, GROUND, 'hop'),
        point(944, DAIS),
        point(CORE_X - 30, DAIS),
      ],
    },
    {
      kind: 'ground',
      points: [
        point(2072, GROUND),
        point(1144, GROUND, 'hop'),
        point(1104, DAIS),
        point(CORE_X + 30, DAIS),
      ],
    },
    {
      kind: 'ground',
      points: [point(-24, RAMPART), point(840, RAMPART, 'hop'), point(CORE_X - 26, 352)],
    },
    {
      kind: 'ground',
      points: [point(2072, RAMPART), point(1208, RAMPART, 'hop'), point(CORE_X + 26, 352)],
    },
    {
      kind: 'air',
      points: [point(-30, AIR_CRUISE), point(760, AIR_CRUISE), point(CORE_X - 28, 330)],
    },
    {
      kind: 'air',
      points: [point(2078, AIR_CRUISE), point(1288, AIR_CRUISE), point(CORE_X + 28, 330)],
    },
    {
      kind: 'crawl',
      points: [
        point(-24, RAMPART_UNDERSIDE),
        point(704, RAMPART_UNDERSIDE),
        point(704, GATE_LINTEL),
        point(736, GATE_LINTEL),
        point(736, RAMPART_UNDERSIDE),
        point(848, RAMPART_UNDERSIDE, 'drop'),
        point(CORE_X - 34, 376),
      ],
    },
    {
      kind: 'crawl',
      points: [
        point(2072, RAMPART_UNDERSIDE),
        point(1344, RAMPART_UNDERSIDE),
        point(1344, GATE_LINTEL),
        point(1312, GATE_LINTEL),
        point(1312, RAMPART_UNDERSIDE),
        point(1200, RAMPART_UNDERSIDE, 'drop'),
        point(CORE_X + 34, 376),
      ],
    },
  ],
  sockets: [
    socket(300, GROUND, 'floor', LANE.lowLeft),
    socket(560, GROUND, 'floor', LANE.lowLeft),
    socket(880, GROUND, 'floor', LANE.lowLeft),
    socket(1168, GROUND, 'floor', LANE.lowRight),
    socket(1488, GROUND, 'floor', LANE.lowRight),
    socket(1748, GROUND, 'floor', LANE.lowRight),
    socket(200, RAMPART, 'floor', LANE.highLeft),
    socket(800, RAMPART, 'floor', LANE.highLeft),
    socket(1248, RAMPART, 'floor', LANE.highRight),
    socket(1848, RAMPART, 'floor', LANE.highRight),
    socket(720, TOWER_TOP, 'floor', LANE.airLeft),
    socket(736, 200, 'wallLeft', LANE.airLeft),
    socket(1328, TOWER_TOP, 'floor', LANE.airRight),
    socket(1312, 200, 'wallRight', LANE.airRight),
    socket(400, RAMPART_UNDERSIDE, 'ceiling', LANE.crawlLeft),
    socket(736, 336, 'wallLeft', LANE.crawlLeft),
    socket(1648, RAMPART_UNDERSIDE, 'ceiling', LANE.crawlRight),
    socket(1312, 336, 'wallRight', LANE.crawlRight),
  ],
  core: { x: CORE_X, y: DAIS },
  heroSpawns: [
    { x: 984, y: DAIS },
    { x: 1064, y: DAIS },
    { x: 952, y: DAIS },
    { x: 1096, y: DAIS },
  ],
  bossAnchor: { x: 1640, y: RAMPART, facing: -1 },
  midBossAnchor: { x: 420, y: GROUND, facing: 1 },
  waves: [
    {
      groups: [
        group('dreg', 6, LANE.lowLeft, 0, 1.3),
        group('dreg', 6, LANE.lowRight, 2, 1.3),
        group('whirr', 6, LANE.lowLeft, 8, 0.7),
      ],
    },
    {
      groups: [
        group('dreg', 6, LANE.lowLeft, 0, 1.2),
        group('dreg', 6, LANE.lowRight, 1, 1.2),
        group('whirr', 8, LANE.lowRight, 8, 0.6),
        group('dreg', 5, LANE.highLeft, 4, 1.5),
        group('dreg', 5, LANE.highRight, 6, 1.5),
        group('tick', 4, LANE.crawlLeft, 5, 1.8),
        group('pallbearer', 2, LANE.airLeft, 7, 2.8),
        group('pallbearer', 2, LANE.airRight, 10, 2.8),
      ],
    },
    {
      groups: [
        group('bulwark', 1, LANE.lowLeft, 0, 1),
        group('bulwark', 1, LANE.lowRight, 4, 1),
        group('dreg', 7, LANE.lowLeft, 2, 1.15),
        group('whirr', 9, LANE.lowRight, 5, 0.55),
        group('dreg', 6, LANE.highLeft, 3, 1.3),
        group('longeye', 1, LANE.highRight, 8, 1),
        group('mite', 8, LANE.lowLeft, 12, 0.4),
        group('tick', 4, LANE.crawlRight, 4, 1.7),
        group('pallbearer', 3, LANE.airRight, 6, 2.4),
        group('dreg', 4, LANE.highRight, 10, 1.4),
      ],
    },
    {
      groups: [
        group('broodhauler', 1, LANE.lowLeft, 0, 1),
        group('broodhauler', 1, LANE.lowRight, 5, 1),
        group('dreg', 7, LANE.lowRight, 1, 1.15),
        group('whirr', 9, LANE.lowLeft, 6, 0.5),
        group('longeye', 2, LANE.highLeft, 2, 3.6),
        group('dreg', 6, LANE.highRight, 4, 1.3),
        group('tick', 5, LANE.crawlLeft, 3, 1.6),
        group('tick', 5, LANE.crawlRight, 7, 1.6),
        group('pallbearer', 3, LANE.airLeft, 5, 2.4),
        group('pallbearer', 3, LANE.airRight, 9, 2.4),
        group('mite', 6, LANE.lowRight, 12, 0.4),
      ],
    },
    {
      boss: 'crucibleKnight',
      groups: [
        group('dreg', 8, LANE.lowRight, 2, 1.3),
        group('whirr', 10, LANE.lowLeft, 6, 0.7),
        group('tick', 6, LANE.crawlRight, 8, 1.9),
        group('dreg', 5, LANE.highLeft, 10, 1.5),
        group('dreg', 5, LANE.highRight, 13, 1.5),
        group('pallbearer', 4, LANE.airLeft, 9, 2.6),
        group('mite', 6, LANE.lowRight, 16, 0.5),
      ],
    },
    {
      groups: [
        group('bulwark', 1, LANE.lowLeft, 0, 1),
        group('bulwark', 1, LANE.lowRight, 3, 1),
        group('broodhauler', 1, LANE.lowRight, 6, 1),
        group('dreg', 6, LANE.lowLeft, 1, 1.15),
        group('dreg', 5, LANE.highRight, 4, 1.3),
        group('whirr', 8, LANE.lowRight, 7, 0.5),
        group('longeye', 2, LANE.highLeft, 2, 3.4),
        group('mite', 8, LANE.lowLeft, 9, 0.38),
        group('tick', 5, LANE.crawlLeft, 3, 1.5),
        group('tick', 4, LANE.crawlRight, 8, 1.5),
        group('pallbearer', 3, LANE.airLeft, 4, 2.2),
        group('pallbearer', 2, LANE.airRight, 8, 2.2),
      ],
    },
    {
      groups: [
        group('broodhauler', 1, LANE.lowLeft, 0, 1),
        group('broodhauler', 1, LANE.lowRight, 4, 1),
        group('bulwark', 2, LANE.lowLeft, 2, 4.5),
        group('dreg', 7, LANE.lowRight, 1, 1.1),
        group('dreg', 6, LANE.highLeft, 3, 1.2),
        group('whirr', 9, LANE.lowLeft, 7, 0.5),
        group('longeye', 2, LANE.highRight, 2, 3.2),
        group('longeye', 1, LANE.highLeft, 10, 1),
        group('mite', 9, LANE.lowRight, 8, 0.36),
        group('tick', 5, LANE.crawlRight, 4, 1.4),
        group('tick', 4, LANE.crawlLeft, 9, 1.4),
        group('pallbearer', 3, LANE.airRight, 5, 2.1),
        group('pallbearer', 2, LANE.airLeft, 9, 2.1),
      ],
    },
    {
      groups: [
        group('bulwark', 2, LANE.lowRight, 0, 4.2),
        group('bulwark', 1, LANE.lowLeft, 3, 1),
        group('broodhauler', 2, LANE.lowLeft, 1, 5.5),
        group('dreg', 7, LANE.lowLeft, 2, 1.1),
        group('dreg', 6, LANE.highRight, 4, 1.2),
        group('whirr', 9, LANE.lowRight, 6, 0.45),
        group('longeye', 2, LANE.highLeft, 1, 3),
        group('longeye', 2, LANE.highRight, 6, 3),
        group('mite', 10, LANE.lowLeft, 10, 0.35),
        group('tick', 5, LANE.crawlLeft, 3, 1.4),
        group('tick', 5, LANE.crawlRight, 7, 1.4),
        group('pallbearer', 3, LANE.airLeft, 4, 2),
        group('pallbearer', 2, LANE.airRight, 8, 2),
      ],
    },
    {
      groups: [
        group('broodhauler', 2, LANE.lowRight, 0, 5),
        group('broodhauler', 1, LANE.lowLeft, 4, 1),
        group('bulwark', 2, LANE.lowLeft, 1, 4),
        group('bulwark', 1, LANE.lowRight, 6, 1),
        group('dreg', 7, LANE.lowRight, 2, 1.05),
        group('dreg', 6, LANE.highLeft, 3, 1.15),
        group('whirr', 9, LANE.lowLeft, 7, 0.45),
        group('longeye', 2, LANE.highRight, 2, 2.8),
        group('longeye', 2, LANE.highLeft, 9, 2.8),
        group('mite', 10, LANE.lowRight, 9, 0.34),
        group('tick', 5, LANE.crawlRight, 4, 1.3),
        group('tick', 5, LANE.crawlLeft, 8, 1.3),
        group('pallbearer', 3, LANE.airRight, 5, 1.9),
        group('pallbearer', 3, LANE.airLeft, 9, 1.9),
      ],
    },
    {
      boss: 'magistrate',
      groups: [
        group('dreg', 8, LANE.lowLeft, 3, 1.3),
        group('dreg', 6, LANE.highRight, 6, 1.5),
        group('whirr', 10, LANE.lowRight, 10, 0.6),
        group('mite', 12, LANE.lowLeft, 14, 0.45),
        group('bulwark', 1, LANE.lowRight, 16, 1),
        group('bulwark', 1, LANE.lowLeft, 24, 1),
        group('broodhauler', 1, LANE.lowRight, 20, 1),
        group('longeye', 2, LANE.highLeft, 8, 6),
        group('longeye', 1, LANE.highRight, 18, 1),
        group('tick', 6, LANE.crawlLeft, 12, 1.8),
        group('tick', 6, LANE.crawlRight, 18, 1.8),
        group('pallbearer', 4, LANE.airLeft, 10, 2.6),
        group('pallbearer', 4, LANE.airRight, 16, 2.6),
        group('dreg', 4, LANE.highLeft, 12, 1.6),
      ],
    },
  ],
  props: [
    { sprite: 'bannerPole', x: 120, y: RAMPART, layer: 'back' },
    { sprite: 'brazier', x: 660, y: RAMPART, layer: 'back' },
    { sprite: 'brazier', x: 1388, y: RAMPART, layer: 'back' },
    { sprite: 'bannerPole', x: 1500, y: RAMPART, layer: 'back', flip: true },
    { sprite: 'bannerPole', x: 1930, y: RAMPART, layer: 'back', flip: true },
    { sprite: 'brazier', x: 936, y: DAIS, layer: 'back' },
    { sprite: 'furnaceVent', x: 140, y: GROUND, layer: 'back' },
    { sprite: 'chainPost', x: 430, y: GROUND, layer: 'back' },
    { sprite: 'slagCart', x: 660, y: GROUND, layer: 'back' },
    { sprite: 'crucibleBucket', x: 800, y: GROUND, layer: 'back' },
    { sprite: 'crucibleBucket', x: 1250, y: GROUND, layer: 'back', flip: true },
    { sprite: 'brazier', x: 1112, y: DAIS, layer: 'back', flip: true },
    { sprite: 'chainPost', x: 1620, y: GROUND, layer: 'back', flip: true },
    { sprite: 'furnaceVent', x: 1900, y: GROUND, layer: 'back', flip: true },
    { sprite: 'ironBarricade', x: 70, y: GROUND, layer: 'front' },
    { sprite: 'ironBarricade', x: 1980, y: GROUND, layer: 'front', flip: true },
  ],
  lights: [
    { x: CORE_X, y: 330, radius: 150, color: 0xffb347, intensity: 1.2, flicker: 0.12 },
    { x: 936, y: 372, radius: 110, color: 0xff6a1a, intensity: 1, flicker: 0.3 },
    { x: 1112, y: 372, radius: 110, color: 0xff6a1a, intensity: 1, flicker: 0.3 },
    { x: 660, y: 262, radius: 100, color: 0xff8a2a, intensity: 0.9, flicker: 0.35 },
    { x: 1388, y: 262, radius: 100, color: 0xff8a2a, intensity: 0.9, flicker: 0.35 },
    { x: 430, y: 400, radius: 150, color: 0xff4a12, intensity: 0.9, flicker: 0.2 },
    { x: 1620, y: 400, radius: 150, color: 0xff4a12, intensity: 0.9, flicker: 0.2 },
    { x: 140, y: 380, radius: 140, color: 0xff6a1a, intensity: 1, flicker: 0.3 },
    { x: 1900, y: 380, radius: 140, color: 0xff6a1a, intensity: 1, flicker: 0.3 },
    { x: 1640, y: 250, radius: 130, color: 0xff5a2a, intensity: 0.8, flicker: 0.25 },
  ],
  palette: {
    ambient: 0xd09a78,
    ambientIntensity: 0.8,
    keyLight: 0xff7a1a,
    keyLightIntensity: 0.85,
    keyLightAngle: 0.9,
    fogNear: 0x9a2a12,
    fogFar: 0xe8742a,
    fogDensity: 0.45,
    accent: 0xff5a2a,
  },
  parTimeSeconds: 620,
  musicTrack: 'kiln',
};
