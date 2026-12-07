import type { StageDef } from '../types/stage';
import { createGrid, fill, gridRows, group, point, socket } from './builder';

const COLUMNS = 104;
const ROWS = 28;
const CAVERN_CEILING = 112;
const HIGH = 208;
const UNDER_HIGH = 224;
const PIPE_STEP = 240;
const MID = 272;
const UNDER_MID = 288;
const ISLAND = 320;
const LOW = 336;
const BED = 400;
const PIPE_FOOT = 208;
const CORE_X = 832;

const LANE = {
  lowLeft: 0,
  midRight: 1,
  highLeft: 2,
  lowRight: 3,
  crawlLeft: 4,
  crawlRight: 5,
  airLeft: 6,
  airRight: 7,
} as const;

const grid = createGrid(COLUMNS, ROWS);
fill(grid, 4, 14, 2, 11, ':');
fill(grid, 26, 14, 2, 11, ':');
fill(grid, 14, 18, 2, 7, ':');
fill(grid, 33, 16, 2, 9, ':');
fill(grid, 40, 18, 2, 7, ':');
fill(grid, 64, 18, 2, 7, ':');
fill(grid, 70, 22, 2, 3, ':');
fill(grid, 78, 22, 2, 3, ':');
fill(grid, 86, 18, 2, 7, ':');
fill(grid, 98, 18, 2, 7, ':');
fill(grid, 0, 0, COLUMNS, 7, '#');
fill(grid, 0, 25, COLUMNS, 3, '#');
fill(grid, 46, 20, 12, 5, '#');
fill(grid, 0, 21, 41, 1, '=');
fill(grid, 0, 13, 29, 1, '#');
fill(grid, 10, 17, 11, 1, '=');
fill(grid, 32, 15, 4, 1, '=');
fill(grid, 39, 17, 4, 1, '=');
fill(grid, 43, 7, 2, 6, '#');
fill(grid, 70, 17, 34, 1, '#');
fill(grid, 76, 21, 28, 1, '=');
fill(grid, 69, 21, 4, 1, '=');
fill(grid, 62, 21, 4, 1, '=');
fill(grid, 63, 17, 4, 1, '=');
fill(grid, 59, 7, 2, 6, '#');

export const DEEPWELL: StageDef = {
  id: 'deepwell',
  index: 2,
  name: 'DEEPWELL SEVEN',
  subtitle: 'The drowned pumps',
  briefing:
    'The crawler is taking on coolant at a flooded pumping plant. Hold the Hearth Core on the island while the tanks fill.',
  rows: gridRows(grid),
  lanes: [
    {
      kind: 'ground',
      points: [
        point(-24, LOW),
        point(648, LOW, 'hop'),
        point(752, ISLAND),
        point(CORE_X - 30, ISLAND),
      ],
    },
    {
      kind: 'ground',
      points: [
        point(1688, MID),
        point(1128, MID, 'hop'),
        point(1056, MID),
        point(1016, MID, 'hop'),
        point(CORE_X + 26, 288),
      ],
    },
    {
      kind: 'ground',
      points: [
        point(-24, HIGH),
        point(456, HIGH, 'hop'),
        point(528, PIPE_STEP),
        point(568, PIPE_STEP, 'hop'),
        point(640, MID),
        point(680, MID, 'hop'),
        point(CORE_X - 26, 288),
      ],
    },
    {
      kind: 'ground',
      points: [
        point(1688, LOW),
        point(1224, LOW, 'hop'),
        point(1160, LOW),
        point(1112, LOW, 'hop'),
        point(1048, LOW),
        point(1000, LOW, 'hop'),
        point(912, ISLAND),
        point(CORE_X + 30, ISLAND),
      ],
    },
    {
      kind: 'crawl',
      points: [
        point(-24, CAVERN_CEILING),
        point(688, CAVERN_CEILING),
        point(688, PIPE_FOOT),
        point(720, PIPE_FOOT, 'drop'),
        point(CORE_X - 32, 304),
      ],
    },
    {
      kind: 'crawl',
      points: [
        point(1688, CAVERN_CEILING),
        point(976, CAVERN_CEILING),
        point(976, PIPE_FOOT),
        point(944, PIPE_FOOT, 'drop'),
        point(CORE_X + 32, 304),
      ],
    },
    {
      kind: 'air',
      points: [point(-30, 144), point(480, 144), point(640, 236), point(CORE_X - 28, 270)],
    },
    {
      kind: 'air',
      points: [point(1694, 176), point(1140, 190), point(1010, 236), point(CORE_X + 28, 266)],
    },
  ],
  sockets: [
    socket(200, LOW, 'floor', LANE.lowLeft),
    socket(456, LOW, 'floor', LANE.lowLeft),
    socket(120, HIGH, 'floor', LANE.highLeft),
    socket(300, HIGH, 'floor', LANE.highLeft),
    socket(248, UNDER_HIGH, 'ceiling', LANE.highLeft),
    socket(420, HIGH, 'floor', LANE.airLeft),
    socket(544, PIPE_STEP, 'floor', LANE.airLeft),
    socket(688, 192, 'wallRight', LANE.crawlLeft),
    socket(776, ISLAND, 'floor', LANE.crawlLeft),
    socket(976, 192, 'wallLeft', LANE.crawlRight),
    socket(888, ISLAND, 'floor', LANE.crawlRight),
    socket(1270, LOW, 'floor', LANE.lowRight),
    socket(1340, UNDER_MID, 'ceiling', LANE.lowRight),
    socket(1510, UNDER_MID, 'ceiling', LANE.lowRight),
    socket(1440, MID, 'floor', LANE.midRight),
    socket(1580, MID, 'floor', LANE.midRight),
    socket(1240, MID, 'floor', LANE.airRight),
    socket(1040, MID, 'floor', LANE.airRight),
  ],
  core: { x: CORE_X, y: ISLAND },
  heroSpawns: [
    { x: 800, y: ISLAND },
    { x: 864, y: ISLAND },
    { x: 756, y: ISLAND },
    { x: 908, y: ISLAND },
  ],
  bossAnchor: { x: 250, y: HIGH, facing: 1 },
  midBossAnchor: { x: 1400, y: MID, facing: -1 },
  waves: [
    {
      groups: [
        group('whirr', 6, LANE.lowLeft, 0, 0.9),
        group('dreg', 4, LANE.lowRight, 3, 1.5),
        group('tick', 2, LANE.crawlLeft, 6, 2.2),
      ],
    },
    {
      groups: [
        group('dreg', 5, LANE.lowLeft, 0, 1.4),
        group('dreg', 5, LANE.midRight, 1, 1.4),
        group('whirr', 8, LANE.lowRight, 8, 0.7),
        group('tick', 4, LANE.crawlRight, 5, 2),
        group('dreg', 3, LANE.highLeft, 7, 1.8),
      ],
    },
    {
      groups: [
        group('bulwark', 1, LANE.lowLeft, 0, 1),
        group('whirr', 9, LANE.lowLeft, 3, 0.6),
        group('tick', 5, LANE.crawlLeft, 2, 1.8),
        group('pallbearer', 3, LANE.airRight, 4, 2.8),
        group('dreg', 6, LANE.midRight, 5, 1.3),
        group('whirr', 5, LANE.lowRight, 10, 0.6),
      ],
    },
    {
      groups: [
        group('tick', 6, LANE.crawlLeft, 0, 1.6),
        group('tick', 6, LANE.crawlRight, 3, 1.6),
        group('whirr', 8, LANE.lowRight, 2, 0.6),
        group('dreg', 6, LANE.highLeft, 4, 1.4),
        group('longeye', 1, LANE.midRight, 8, 1),
        group('pallbearer', 3, LANE.airLeft, 6, 2.6),
        group('bulwark', 1, LANE.lowRight, 12, 1),
      ],
    },
    {
      boss: 'sluicer',
      groups: [
        group('dreg', 6, LANE.midRight, 2, 1.5),
        group('whirr', 10, LANE.lowLeft, 6, 0.75),
        group('tick', 6, LANE.crawlRight, 8, 2),
        group('dreg', 4, LANE.highLeft, 12, 1.7),
        group('pallbearer', 3, LANE.airLeft, 10, 3),
      ],
    },
    {
      groups: [
        group('longeye', 1, LANE.highLeft, 0, 1),
        group('longeye', 1, LANE.midRight, 3, 1),
        group('bulwark', 2, LANE.lowRight, 0, 4),
        group('whirr', 8, LANE.lowLeft, 1, 0.55),
        group('dreg', 6, LANE.midRight, 5, 1.25),
        group('tick', 6, LANE.crawlLeft, 4, 1.6),
        group('pallbearer', 3, LANE.airRight, 6, 2.6),
        group('pallbearer', 3, LANE.airLeft, 9, 2.6),
      ],
    },
    {
      groups: [
        group('broodhauler', 1, LANE.lowLeft, 0, 1),
        group('tick', 8, LANE.crawlRight, 2, 1.4),
        group('whirr', 9, LANE.lowRight, 3, 0.5),
        group('whirr', 8, LANE.lowLeft, 10, 0.5),
        group('dreg', 6, LANE.highLeft, 5, 1.4),
        group('longeye', 2, LANE.midRight, 8, 3.6),
        group('pallbearer', 3, LANE.airRight, 7, 2.4),
      ],
    },
    {
      groups: [
        group('bulwark', 2, LANE.lowLeft, 0, 4.5),
        group('bulwark', 1, LANE.lowRight, 3, 1),
        group('broodhauler', 1, LANE.lowRight, 8, 1),
        group('pallbearer', 3, LANE.airLeft, 2, 2.4),
        group('pallbearer', 3, LANE.airRight, 5, 2.4),
        group('whirr', 10, LANE.midRight, 4, 0.5),
        group('tick', 7, LANE.crawlLeft, 6, 1.4),
        group('tick', 7, LANE.crawlRight, 10, 1.4),
        group('dreg', 5, LANE.highLeft, 6, 1.3),
      ],
    },
    {
      boss: 'undertow',
      groups: [
        group('whirr', 12, LANE.lowLeft, 3, 0.6),
        group('dreg', 7, LANE.lowRight, 5, 1.4),
        group('tick', 6, LANE.crawlLeft, 10, 1.8),
        group('tick', 6, LANE.crawlRight, 16, 1.8),
        group('dreg', 5, LANE.midRight, 8, 1.7),
        group('pallbearer', 4, LANE.airRight, 14, 2.8),
        group('bulwark', 2, LANE.lowLeft, 22, 5),
        group('whirr', 2, LANE.lowRight, 20, 1),
      ],
    },
  ],
  props: [
    { sprite: 'hazardLamp', x: 200, y: HIGH, layer: 'back' },
    { sprite: 'gaugePost', x: 360, y: HIGH, layer: 'back' },
    { sprite: 'sealedDrum', x: 130, y: LOW, layer: 'back' },
    { sprite: 'railSection', x: 330, y: LOW, layer: 'back' },
    { sprite: 'valveWheel', x: 600, y: LOW, layer: 'back' },
    { sprite: 'standPipe', x: 696, y: BED, layer: 'back' },
    { sprite: 'pipeElbow', x: 960, y: BED, layer: 'back', flip: true },
    { sprite: 'standPipe', x: 1080, y: BED, layer: 'back', flip: true },
    { sprite: 'railSection', x: 1190, y: MID, layer: 'back' },
    { sprite: 'hazardLamp', x: 1340, y: MID, layer: 'back' },
    { sprite: 'valveWheel', x: 1510, y: MID, layer: 'back', flip: true },
    { sprite: 'sealedDrum', x: 1400, y: LOW, layer: 'back' },
    { sprite: 'gaugePost', x: 1560, y: LOW, layer: 'back' },
    { sprite: 'pumpUnit', x: 52, y: LOW, layer: 'front' },
    { sprite: 'pumpUnit', x: 1612, y: LOW, layer: 'front', flip: true },
  ],
  lights: [
    { x: CORE_X, y: 270, radius: 150, color: 0x9dffe0, intensity: 1, flicker: 0.08 },
    { x: 200, y: 410, radius: 150, color: 0x35ffd0, intensity: 0.6, flicker: 0.12 },
    { x: 696, y: 410, radius: 160, color: 0x35ffd0, intensity: 0.7, flicker: 0.12 },
    { x: 960, y: 410, radius: 160, color: 0x35ffd0, intensity: 0.7, flicker: 0.12 },
    { x: 1400, y: 410, radius: 150, color: 0x35ffd0, intensity: 0.6, flicker: 0.12 },
    { x: 200, y: 170, radius: 70, color: 0xffb030, intensity: 0.6, flicker: 0.25 },
    { x: 1340, y: 236, radius: 70, color: 0xffb030, intensity: 0.6, flicker: 0.25 },
    { x: 704, y: 224, radius: 56, color: 0xffb030, intensity: 0.45, flicker: 0.3 },
  ],
  palette: {
    ambient: 0x4f8f8a,
    ambientIntensity: 0.68,
    keyLight: 0x4dffc3,
    keyLightIntensity: 0.45,
    keyLightAngle: 1.1,
    fogNear: 0x0c2a2e,
    fogFar: 0x1f6b5c,
    fogDensity: 0.55,
    accent: 0xffb030,
  },
  parTimeSeconds: 500,
  musicTrack: 'deepwell',
};
