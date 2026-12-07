import type { StageDef } from '../types/stage';
import { createGrid, fill, gridRows, group, point, socket } from './builder';

const COLUMNS = 96;
const ROWS = 24;
const GROUND = 320;
const LEDGE = 256;
const CATWALK = 208;
const PERCH = 192;
const DECK = 128;
const UNDERSIDE = 144;
const CATWALK_UNDERSIDE = 224;

const LANE = {
  groundLeft: 0,
  groundRight: 1,
  upperLeft: 2,
  upperRight: 3,
  airLeft: 4,
  airRight: 5,
  crawl: 6,
} as const;

const grid = createGrid(COLUMNS, ROWS);
fill(grid, 0, 20, COLUMNS, 4, '#');
fill(grid, 0, 13, 24, 1, '#');
fill(grid, 72, 13, 24, 1, '#');
fill(grid, 27, 16, 7, 1, '=');
fill(grid, 62, 16, 7, 1, '=');
fill(grid, 34, 12, 3, 1, '=');
fill(grid, 38, 8, 58, 1, '#');
fill(grid, 38, 9, 1, 4, '#');
fill(grid, 57, 9, 1, 4, '#');

export const MERIDIAN: StageDef = {
  id: 'meridian',
  index: 0,
  name: 'MERIDIAN SINK',
  subtitle: 'The buried city',
  briefing:
    'The crawler has stalled in the plaza of a drowned city of sand. Hold the Hearth Core until it restarts.',
  rows: gridRows(grid),
  lanes: [
    { kind: 'ground', points: [point(-24, GROUND), point(738, GROUND)] },
    { kind: 'ground', points: [point(1560, GROUND), point(798, GROUND)] },
    {
      kind: 'ground',
      points: [
        point(-24, CATWALK),
        point(380, CATWALK, 'drop'),
        point(446, LEDGE),
        point(536, LEDGE, 'hop'),
        point(742, 288),
      ],
    },
    {
      kind: 'ground',
      points: [
        point(1560, CATWALK),
        point(1156, CATWALK, 'drop'),
        point(1090, LEDGE),
        point(1000, LEDGE, 'hop'),
        point(794, 288),
      ],
    },
    {
      kind: 'air',
      points: [point(-30, 120), point(366, 146), point(414, 236), point(600, 236), point(750, 270)],
    },
    { kind: 'air', points: [point(1566, 186), point(980, 190), point(940, 236), point(786, 270)] },
    {
      kind: 'crawl',
      points: [
        point(1560, UNDERSIDE),
        point(928, UNDERSIDE),
        point(928, CATWALK, 'drop'),
        point(800, 300),
      ],
    },
  ],
  sockets: [
    socket(200, GROUND, 'floor', LANE.groundLeft),
    socket(408, GROUND, 'floor', LANE.groundLeft),
    socket(592, GROUND, 'floor', LANE.groundLeft),
    socket(944, GROUND, 'floor', LANE.groundRight),
    socket(1128, GROUND, 'floor', LANE.groundRight),
    socket(1336, GROUND, 'floor', LANE.groundRight),
    socket(300, CATWALK, 'floor', LANE.upperLeft),
    socket(1236, CATWALK, 'floor', LANE.upperRight),
    socket(488, LEDGE, 'floor', LANE.upperLeft),
    socket(1048, LEDGE, 'floor', LANE.upperRight),
    socket(248, CATWALK_UNDERSIDE, 'ceiling', LANE.groundLeft),
    socket(1288, CATWALK_UNDERSIDE, 'ceiling', LANE.groundRight),
    socket(688, UNDERSIDE, 'ceiling', LANE.upperLeft),
    socket(848, UNDERSIDE, 'ceiling', LANE.crawl),
    socket(624, 176, 'wallLeft', LANE.upperLeft),
    socket(928, 176, 'wallLeft', LANE.crawl),
    socket(768, DECK, 'floor', LANE.airLeft),
    socket(568, PERCH, 'floor', LANE.upperLeft),
  ],
  core: { x: 768, y: GROUND },
  heroSpawns: [
    { x: 706, y: GROUND },
    { x: 830, y: GROUND },
    { x: 674, y: GROUND },
    { x: 862, y: GROUND },
  ],
  bossAnchor: { x: 1290, y: GROUND, facing: -1 },
  midBossAnchor: { x: 250, y: GROUND, facing: 1 },
  waves: [
    {
      groups: [
        group('dreg', 5, LANE.groundLeft, 0, 1.6),
        group('whirr', 4, LANE.groundRight, 4, 1.1),
      ],
    },
    {
      groups: [
        group('dreg', 5, LANE.groundLeft, 0, 1.5),
        group('dreg', 5, LANE.groundRight, 1, 1.5),
        group('whirr', 6, LANE.groundLeft, 9, 0.8),
        group('dreg', 3, LANE.upperLeft, 6, 2),
      ],
    },
    {
      groups: [
        group('bulwark', 1, LANE.groundLeft, 0, 1),
        group('dreg', 6, LANE.groundLeft, 2, 1.4),
        group('pallbearer', 3, LANE.airRight, 4, 3),
        group('whirr', 8, LANE.groundRight, 6, 0.7),
        group('dreg', 4, LANE.upperRight, 8, 1.8),
      ],
    },
    {
      boss: 'sandsaw',
      groups: [
        group('dreg', 6, LANE.groundRight, 2, 1.6),
        group('whirr', 8, LANE.groundLeft, 6, 0.9),
        group('tick', 4, LANE.crawl, 8, 2.4),
        group('dreg', 4, LANE.upperLeft, 12, 1.8),
      ],
    },
    {
      groups: [
        group('longeye', 1, LANE.upperLeft, 0, 1),
        group('longeye', 1, LANE.upperRight, 3, 1),
        group('bulwark', 2, LANE.groundRight, 0, 4),
        group('dreg', 6, LANE.groundLeft, 1, 1.3),
        group('dreg', 5, LANE.groundRight, 5, 1.3),
        group('pallbearer', 2, LANE.airLeft, 6, 3),
        group('pallbearer', 2, LANE.airRight, 9, 3),
      ],
    },
    {
      groups: [
        group('broodhauler', 1, LANE.groundLeft, 0, 1),
        group('tick', 6, LANE.crawl, 2, 1.8),
        group('whirr', 7, LANE.groundRight, 3, 0.6),
        group('whirr', 6, LANE.groundLeft, 10, 0.6),
        group('dreg', 6, LANE.upperRight, 5, 1.5),
        group('longeye', 2, LANE.upperLeft, 8, 4),
      ],
    },
    {
      groups: [
        group('bulwark', 2, LANE.groundLeft, 0, 5),
        group('bulwark', 1, LANE.groundRight, 3, 1),
        group('broodhauler', 1, LANE.groundRight, 8, 1),
        group('pallbearer', 3, LANE.airLeft, 2, 2.6),
        group('pallbearer', 3, LANE.airRight, 5, 2.6),
        group('dreg', 7, LANE.groundLeft, 4, 1.2),
        group('dreg', 6, LANE.upperRight, 6, 1.4),
        group('tick', 6, LANE.crawl, 10, 1.6),
      ],
    },
    {
      boss: 'dustmaw',
      groups: [
        group('dreg', 8, LANE.groundLeft, 3, 1.5),
        group('whirr', 10, LANE.groundLeft, 12, 0.7),
        group('dreg', 5, LANE.upperLeft, 8, 1.8),
        group('pallbearer', 4, LANE.airLeft, 14, 3),
        group('tick', 5, LANE.crawl, 18, 2),
        group('bulwark', 1, LANE.groundLeft, 22, 1),
      ],
    },
  ],
  props: [
    { sprite: 'carHusk', x: 110, y: GROUND, layer: 'back' },
    { sprite: 'dryShrub', x: 310, y: GROUND, layer: 'back' },
    { sprite: 'rebarSlab', x: 500, y: GROUND, layer: 'back' },
    { sprite: 'blankSign', x: 1040, y: GROUND, layer: 'back' },
    { sprite: 'rustPipe', x: 1232, y: GROUND, layer: 'back' },
    { sprite: 'carHusk', x: 1432, y: GROUND, layer: 'back', flip: true },
    { sprite: 'leaningLamp', x: 120, y: CATWALK, layer: 'back' },
    { sprite: 'leaningLamp', x: 1400, y: CATWALK, layer: 'back', flip: true },
    { sprite: 'rustPipe', x: 880, y: DECK, layer: 'back', flip: true },
    { sprite: 'waterTank', x: 1000, y: DECK, layer: 'back' },
    { sprite: 'brokenPylon', x: 1200, y: DECK, layer: 'back' },
    { sprite: 'brokenPylon', x: 56, y: GROUND, layer: 'front' },
    { sprite: 'dryShrub', x: 1496, y: GROUND, layer: 'front' },
  ],
  lights: [
    { x: 768, y: 268, radius: 150, color: 0xffd98a, intensity: 1.1, flicker: 0.08 },
    { x: 200, y: 300, radius: 70, color: 0xff9a4a, intensity: 0.6, flicker: 0.2 },
    { x: 1336, y: 300, radius: 70, color: 0xff9a4a, intensity: 0.6, flicker: 0.2 },
    { x: 488, y: 236, radius: 60, color: 0x6ad8ff, intensity: 0.5, flicker: 0.1 },
    { x: 1048, y: 236, radius: 60, color: 0x6ad8ff, intensity: 0.5, flicker: 0.1 },
  ],
  palette: {
    ambient: 0x8a6f8f,
    ambientIntensity: 0.74,
    keyLight: 0xffb070,
    keyLightIntensity: 0.55,
    keyLightAngle: -0.5,
    fogNear: 0x8a4a5a,
    fogFar: 0xd9764a,
    fogDensity: 0.5,
    accent: 0xffa23a,
  },
  parTimeSeconds: 430,
  musicTrack: 'meridian',
};
