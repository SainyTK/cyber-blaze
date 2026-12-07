import type { StageDef } from '../types/stage';
import { createGrid, fill, gridRows, group, point, socket } from './builder';

const COLUMNS = 120;
const ROWS = 28;
const RAIL_TOP = 144;
const RAIL_UNDERSIDE = 176;
const GANTRY = 256;
const PIPE_FOOT = 272;
const BELT_HIGH = 320;
const BELT_LOW = 352;
const GROUND = 384;
const CORE_X = 1344;

const LANE = {
  conveyor: 0,
  rightGate: 1,
  gantry: 2,
  crawlRight: 3,
  crawlLeft: 4,
  airLeft: 5,
  airRight: 6,
} as const;

const grid = createGrid(COLUMNS, ROWS);
fill(grid, 10, 11, 2, 13, ':');
fill(grid, 30, 11, 2, 13, ':');
fill(grid, 48, 11, 2, 13, ':');
fill(grid, 64, 11, 2, 13, ':');
fill(grid, 4, 21, 1, 3, ':');
fill(grid, 77, 21, 2, 3, ':');
fill(grid, 90, 21, 2, 3, ':');
fill(grid, 102, 17, 2, 7, ':');
fill(grid, 110, 11, 2, 13, ':');
fill(grid, 0, 24, COLUMNS, 4, '#');
fill(grid, 0, 9, 80, 2, '#');
fill(grid, 78, 11, 2, 5, '#');
fill(grid, 96, 9, 24, 2, '#');
fill(grid, 94, 9, 2, 8, '#');
fill(grid, 0, 16, 71, 1, '=');
fill(grid, 96, 16, 15, 1, '=');
fill(grid, 3, 20, 3, 1, '=');
fill(grid, 34, 22, 13, 2, '#');
fill(grid, 50, 20, 13, 4, '#');
fill(grid, 66, 22, 9, 2, '#');
fill(grid, 76, 20, 4, 1, '=');
fill(grid, 88, 20, 6, 1, '=');

export const VERDIGRIS: StageDef = {
  id: 'verdigris',
  index: 4,
  name: 'VERDIGRIS WORKS',
  subtitle: 'The factory that grew',
  briefing:
    'The crawler is cutting through a factory the jungle took back. Hold the Hearth Core at the end of the line until the gate is clear.',
  rows: gridRows(grid),
  lanes: [
    {
      kind: 'ground',
      points: [
        point(-24, GROUND),
        point(520, GROUND, 'hop'),
        point(560, BELT_LOW),
        point(736, BELT_LOW, 'hop'),
        point(816, BELT_HIGH),
        point(992, BELT_HIGH, 'hop'),
        point(1072, BELT_LOW),
        point(1184, BELT_LOW, 'hop'),
        point(1224, GROUND),
        point(CORE_X - 30, GROUND),
      ],
    },
    { kind: 'ground', points: [point(1944, GROUND), point(CORE_X + 30, GROUND)] },
    {
      kind: 'ground',
      points: [
        point(-24, GANTRY),
        point(1128, GANTRY, 'hop'),
        point(1232, BELT_HIGH),
        point(1272, BELT_HIGH, 'hop'),
        point(CORE_X - 26, 352),
      ],
    },
    {
      kind: 'crawl',
      points: [
        point(1944, RAIL_UNDERSIDE),
        point(1536, RAIL_UNDERSIDE),
        point(1536, PIPE_FOOT),
        point(1504, PIPE_FOOT, 'drop'),
        point(CORE_X + 34, 366),
      ],
    },
    {
      kind: 'crawl',
      points: [
        point(-24, RAIL_UNDERSIDE),
        point(1248, RAIL_UNDERSIDE),
        point(1248, GANTRY),
        point(1280, GANTRY, 'drop'),
        point(CORE_X - 32, 364),
      ],
    },
    {
      kind: 'air',
      points: [point(-30, 214), point(1160, 214), point(CORE_X - 22, 330)],
    },
    {
      kind: 'air',
      points: [point(1950, 90), point(1470, 112), point(CORE_X + 24, 330)],
    },
  ],
  sockets: [
    socket(640, BELT_LOW, 'floor', LANE.conveyor),
    socket(800, 352, 'wallRight', LANE.conveyor),
    socket(904, BELT_HIGH, 'floor', LANE.conveyor),
    socket(1008, 352, 'wallLeft', LANE.conveyor),
    socket(1128, BELT_LOW, 'floor', LANE.conveyor),
    socket(1460, GROUND, 'floor', LANE.rightGate),
    socket(1600, GROUND, 'floor', LANE.rightGate),
    socket(1740, GROUND, 'floor', LANE.rightGate),
    socket(360, GANTRY, 'floor', LANE.gantry),
    socket(1000, GANTRY, 'floor', LANE.gantry),
    socket(520, RAIL_UNDERSIDE, 'ceiling', LANE.crawlLeft),
    socket(1090, RAIL_UNDERSIDE, 'ceiling', LANE.crawlLeft),
    socket(760, RAIL_UNDERSIDE, 'ceiling', LANE.airLeft),
    socket(1248, BELT_HIGH, 'floor', LANE.airLeft),
    socket(1640, RAIL_UNDERSIDE, 'ceiling', LANE.crawlRight),
    socket(1504, 240, 'wallRight', LANE.crawlRight),
    socket(1780, RAIL_UNDERSIDE, 'ceiling', LANE.airRight),
    socket(1456, BELT_HIGH, 'floor', LANE.airRight),
  ],
  core: { x: CORE_X, y: GROUND },
  heroSpawns: [
    { x: 1304, y: GROUND },
    { x: 1384, y: GROUND },
    { x: 1272, y: GROUND },
    { x: 1416, y: GROUND },
  ],
  bossAnchor: { x: 1640, y: GROUND, facing: -1 },
  midBossAnchor: { x: 300, y: GROUND, facing: 1 },
  waves: [
    {
      groups: [
        group('dreg', 6, LANE.conveyor, 0, 1.3),
        group('mite', 6, LANE.rightGate, 3, 0.6),
        group('dreg', 4, LANE.gantry, 5, 1.6),
      ],
    },
    {
      groups: [
        group('broodhauler', 1, LANE.conveyor, 0, 1),
        group('dreg', 6, LANE.conveyor, 2, 1.25),
        group('whirr', 8, LANE.rightGate, 4, 0.65),
        group('dreg', 5, LANE.gantry, 3, 1.5),
        group('mite', 8, LANE.rightGate, 12, 0.45),
        group('tick', 3, LANE.crawlRight, 6, 2),
        group('pallbearer', 2, LANE.airRight, 8, 3),
      ],
    },
    {
      groups: [
        group('broodhauler', 1, LANE.rightGate, 0, 1),
        group('mite', 10, LANE.conveyor, 2, 0.45),
        group('dreg', 7, LANE.conveyor, 6, 1.2),
        group('bulwark', 1, LANE.conveyor, 10, 1),
        group('whirr', 7, LANE.rightGate, 5, 0.6),
        group('dreg', 5, LANE.gantry, 4, 1.4),
        group('tick', 4, LANE.crawlLeft, 6, 1.8),
        group('pallbearer', 3, LANE.airLeft, 7, 2.6),
      ],
    },
    {
      groups: [
        group('broodhauler', 2, LANE.conveyor, 0, 6),
        group('mite', 10, LANE.rightGate, 1, 0.4),
        group('dreg', 7, LANE.gantry, 2, 1.2),
        group('whirr', 8, LANE.conveyor, 8, 0.55),
        group('longeye', 2, LANE.gantry, 10, 4),
        group('tick', 4, LANE.crawlRight, 4, 1.7),
        group('tick', 4, LANE.crawlLeft, 8, 1.7),
        group('pallbearer', 3, LANE.airRight, 6, 2.4),
        group('dreg', 2, LANE.rightGate, 12, 1.5),
      ],
    },
    {
      boss: 'mulcher',
      groups: [
        group('dreg', 7, LANE.rightGate, 2, 1.4),
        group('mite', 10, LANE.conveyor, 6, 0.5),
        group('whirr', 8, LANE.rightGate, 10, 0.7),
        group('tick', 5, LANE.crawlRight, 8, 2),
        group('dreg', 5, LANE.gantry, 12, 1.5),
        group('pallbearer', 3, LANE.airLeft, 10, 2.8),
      ],
    },
    {
      groups: [
        group('broodhauler', 1, LANE.conveyor, 0, 1),
        group('broodhauler', 1, LANE.rightGate, 4, 1),
        group('bulwark', 2, LANE.rightGate, 1, 4.5),
        group('mite', 10, LANE.rightGate, 6, 0.4),
        group('dreg', 7, LANE.conveyor, 2, 1.2),
        group('longeye', 2, LANE.gantry, 3, 3.6),
        group('dreg', 5, LANE.gantry, 8, 1.3),
        group('tick', 5, LANE.crawlLeft, 5, 1.6),
        group('pallbearer', 3, LANE.airLeft, 6, 2.4),
        group('pallbearer', 4, LANE.airRight, 9, 2.4),
      ],
    },
    {
      groups: [
        group('broodhauler', 2, LANE.rightGate, 0, 6),
        group('mite', 12, LANE.conveyor, 1, 0.4),
        group('mite', 8, LANE.rightGate, 8, 0.4),
        group('whirr', 8, LANE.conveyor, 6, 0.5),
        group('dreg', 6, LANE.gantry, 3, 1.2),
        group('bulwark', 1, LANE.conveyor, 10, 1),
        group('tick', 5, LANE.crawlRight, 4, 1.5),
        group('pallbearer', 4, LANE.airRight, 5, 2.2),
      ],
    },
    {
      groups: [
        group('broodhauler', 2, LANE.conveyor, 0, 5.5),
        group('broodhauler', 1, LANE.rightGate, 3, 1),
        group('bulwark', 2, LANE.rightGate, 5, 4.5),
        group('mite', 12, LANE.rightGate, 2, 0.38),
        group('dreg', 8, LANE.conveyor, 4, 1.15),
        group('longeye', 3, LANE.gantry, 2, 3.2),
        group('dreg', 5, LANE.gantry, 9, 1.3),
        group('tick', 5, LANE.crawlLeft, 6, 1.5),
        group('tick', 4, LANE.crawlRight, 9, 1.5),
        group('pallbearer', 4, LANE.airLeft, 4, 2.2),
        group('pallbearer', 3, LANE.airRight, 8, 2.2),
      ],
    },
    {
      groups: [
        group('broodhauler', 2, LANE.conveyor, 0, 5),
        group('broodhauler', 2, LANE.rightGate, 2, 5),
        group('mite', 12, LANE.conveyor, 4, 0.36),
        group('mite', 10, LANE.rightGate, 9, 0.36),
        group('whirr', 8, LANE.rightGate, 5, 0.5),
        group('dreg', 6, LANE.gantry, 3, 1.2),
        group('longeye', 2, LANE.gantry, 10, 3.4),
        group('bulwark', 1, LANE.conveyor, 12, 1),
        group('tick', 5, LANE.crawlRight, 6, 1.4),
        group('pallbearer', 4, LANE.airLeft, 5, 2.1),
      ],
    },
    {
      boss: 'thornmother',
      groups: [
        group('dreg', 8, LANE.conveyor, 3, 1.3),
        group('mite', 14, LANE.rightGate, 8, 0.5),
        group('whirr', 8, LANE.rightGate, 16, 0.6),
        group('dreg', 6, LANE.gantry, 6, 1.5),
        group('broodhauler', 1, LANE.conveyor, 12, 1),
        group('broodhauler', 1, LANE.rightGate, 22, 1),
        group('tick', 6, LANE.crawlLeft, 14, 1.8),
        group('tick', 4, LANE.crawlRight, 18, 1.8),
        group('pallbearer', 4, LANE.airRight, 12, 2.8),
        group('pallbearer', 3, LANE.airLeft, 20, 2.8),
        group('longeye', 2, LANE.gantry, 16, 6),
        group('bulwark', 1, LANE.conveyor, 24, 1),
      ],
    },
  ],
  props: [
    { sprite: 'rustedArm', x: 160, y: GROUND, layer: 'back' },
    { sprite: 'fernCluster', x: 420, y: GROUND, layer: 'back' },
    { sprite: 'conveyorEnd', x: 516, y: GROUND, layer: 'back' },
    { sprite: 'controlBox', x: 704, y: BELT_LOW, layer: 'back' },
    { sprite: 'sporePod', x: 952, y: BELT_HIGH, layer: 'back' },
    { sprite: 'vinePipe', x: 1176, y: BELT_LOW, layer: 'back' },
    { sprite: 'vineLamp', x: 296, y: GANTRY, layer: 'back' },
    { sprite: 'giantLeaf', x: 180, y: RAIL_TOP, layer: 'back' },
    { sprite: 'giantLeaf', x: 620, y: RAIL_TOP, layer: 'back', flip: true },
    { sprite: 'sporePod', x: 940, y: RAIL_TOP, layer: 'back' },
    { sprite: 'sporePod', x: 1580, y: RAIL_TOP, layer: 'back' },
    { sprite: 'giantLeaf', x: 1700, y: RAIL_TOP, layer: 'back' },
    { sprite: 'vineLamp', x: 1680, y: GANTRY, layer: 'back', flip: true },
    { sprite: 'controlBox', x: 1530, y: GROUND, layer: 'back' },
    { sprite: 'fernCluster', x: 60, y: GROUND, layer: 'front' },
    { sprite: 'rustedArm', x: 1856, y: GROUND, layer: 'front', flip: true },
  ],
  lights: [
    { x: CORE_X, y: 300, radius: 170, color: 0xcfe8ff, intensity: 0.9, flicker: 0.06 },
    { x: 296, y: 220, radius: 90, color: 0xffd060, intensity: 0.6, flicker: 0.2 },
    { x: 1680, y: 220, radius: 90, color: 0xffd060, intensity: 0.6, flicker: 0.2 },
    { x: 940, y: 130, radius: 60, color: 0x4dffd0, intensity: 0.6, flicker: 0.3 },
    { x: 1580, y: 130, radius: 60, color: 0x4dffd0, intensity: 0.6, flicker: 0.3 },
    { x: 952, y: 300, radius: 60, color: 0x4dffd0, intensity: 0.5, flicker: 0.3 },
    { x: 704, y: 330, radius: 60, color: 0x8dff3a, intensity: 0.4, flicker: 0.4 },
    { x: 160, y: 350, radius: 90, color: 0x4dffd0, intensity: 0.35, flicker: 0.15 },
    { x: 1530, y: 350, radius: 90, color: 0x8dff3a, intensity: 0.4, flicker: 0.4 },
  ],
  palette: {
    ambient: 0x5f9a78,
    ambientIntensity: 0.66,
    keyLight: 0xbfd8ff,
    keyLightIntensity: 0.5,
    keyLightAngle: -0.9,
    fogNear: 0x0e2a1e,
    fogFar: 0x2f6a4a,
    fogDensity: 0.5,
    accent: 0x4dffd0,
  },
  parTimeSeconds: 450,
  musicTrack: 'verdigris',
};
