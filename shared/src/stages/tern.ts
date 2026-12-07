import type { StageDef } from '../types/stage';
import { createGrid, fill, gridRows, group, point, socket } from './builder';

const COLUMNS = 112;
const ROWS = 26;
const GROUND = 336;
const MEZZANINE = 272;
const ROOF = 208;
const CEILING = 224;
const DUCT = 240;
const CORE_X = 896;

const LANE = {
  groundLeft: 0,
  groundRight: 1,
  roofLeft: 2,
  roofRight: 3,
  air: 4,
  crawl: 5,
} as const;

const grid = createGrid(COLUMNS, ROWS);
fill(grid, 0, 14, COLUMNS, 7, ':');
fill(grid, 0, 21, COLUMNS, 5, '#');
fill(grid, 0, 13, COLUMNS, 1, '#');
fill(grid, 47, 13, 3, 1, '.');
fill(grid, 54, 13, 4, 1, '.');
fill(grid, 62, 13, 3, 1, '.');
fill(grid, 97, 13, 3, 1, '.');
fill(grid, 44, 14, 2, 4, '#');
fill(grid, 66, 14, 2, 4, '#');
fill(grid, 46, 17, 7, 1, '=');
fill(grid, 59, 17, 7, 1, '=');
fill(grid, 96, 17, 5, 1, '=');
fill(grid, 30, 17, 8, 1, '=');
fill(grid, 80, 17, 7, 1, '=');
fill(grid, 72, 14, 7, 1, '#');
fill(grid, 88, 14, 7, 1, '#');

export const TERN: StageDef = {
  id: 'tern',
  index: 1,
  name: 'TERN STATION',
  subtitle: 'The frozen watch',
  briefing:
    'The crawler shelters in the hall of a research base lost to the ice. Hold the Hearth Core while the aurora storm passes.',
  rows: gridRows(grid),
  lanes: [
    { kind: 'ground', points: [point(-24, GROUND), point(CORE_X - 30, GROUND)] },
    { kind: 'ground', points: [point(1816, GROUND), point(CORE_X + 30, GROUND)] },
    {
      kind: 'ground',
      points: [
        point(-24, ROOF),
        point(752, ROOF, 'drop'),
        point(784, MEZZANINE),
        point(840, MEZZANINE, 'hop'),
        point(CORE_X - 26, 304),
      ],
    },
    {
      kind: 'ground',
      points: [
        point(1816, ROOF),
        point(1604, ROOF, 'hop'),
        point(1548, ROOF),
        point(1040, ROOF, 'drop'),
        point(1008, MEZZANINE),
        point(952, MEZZANINE, 'hop'),
        point(CORE_X + 26, 304),
      ],
    },
    {
      kind: 'air',
      points: [point(1822, 120), point(1060, 150), point(CORE_X, 176), point(CORE_X, 290)],
    },
    {
      kind: 'crawl',
      points: [
        point(-24, CEILING),
        point(704, CEILING),
        point(704, 288),
        point(736, 288, 'drop'),
        point(CORE_X - 38, 328),
      ],
    },
  ],
  sockets: [
    socket(232, GROUND, 'floor', LANE.groundLeft),
    socket(504, GROUND, 'floor', LANE.groundLeft),
    socket(736, 248, 'wallLeft', LANE.groundLeft),
    socket(1288, GROUND, 'floor', LANE.groundRight),
    socket(1560, GROUND, 'floor', LANE.groundRight),
    socket(1056, 248, 'wallRight', LANE.groundRight),
    socket(1200, DUCT, 'ceiling', LANE.groundRight),
    socket(1456, DUCT, 'ceiling', LANE.groundRight),
    socket(328, CEILING, 'ceiling', LANE.crawl),
    socket(600, CEILING, 'ceiling', LANE.crawl),
    socket(280, ROOF, 'floor', LANE.roofLeft),
    socket(560, ROOF, 'floor', LANE.roofLeft),
    socket(800, MEZZANINE, 'floor', LANE.roofLeft),
    socket(1240, ROOF, 'floor', LANE.roofRight),
    socket(1500, ROOF, 'floor', LANE.roofRight),
    socket(992, MEZZANINE, 'floor', LANE.roofRight),
    socket(1112, ROOF, 'floor', LANE.air),
    socket(1380, ROOF, 'floor', LANE.air),
  ],
  core: { x: CORE_X, y: GROUND },
  heroSpawns: [
    { x: 850, y: GROUND },
    { x: 942, y: GROUND },
    { x: 818, y: GROUND },
    { x: 974, y: GROUND },
  ],
  bossAnchor: { x: 1300, y: ROOF, facing: -1 },
  midBossAnchor: { x: 400, y: GROUND, facing: 1 },
  waves: [
    {
      groups: [
        group('dreg', 5, LANE.groundLeft, 0, 1.5),
        group('whirr', 5, LANE.groundRight, 4, 1),
      ],
    },
    {
      groups: [
        group('dreg', 5, LANE.groundLeft, 0, 1.4),
        group('dreg', 5, LANE.groundRight, 1, 1.4),
        group('whirr', 7, LANE.groundLeft, 9, 0.75),
        group('dreg', 4, LANE.roofLeft, 6, 1.9),
        group('longeye', 1, LANE.roofRight, 10, 1),
      ],
    },
    {
      groups: [
        group('bulwark', 1, LANE.groundLeft, 0, 1),
        group('dreg', 6, LANE.groundLeft, 2, 1.3),
        group('pallbearer', 3, LANE.air, 4, 2.8),
        group('whirr', 8, LANE.groundRight, 6, 0.65),
        group('dreg', 4, LANE.roofRight, 8, 1.7),
        group('longeye', 1, LANE.roofLeft, 10, 1),
        group('tick', 2, LANE.crawl, 12, 2.2),
      ],
    },
    {
      boss: 'rimehound',
      groups: [
        group('dreg', 6, LANE.groundRight, 2, 1.5),
        group('whirr', 8, LANE.groundLeft, 6, 0.85),
        group('tick', 5, LANE.crawl, 8, 2.2),
        group('dreg', 4, LANE.roofLeft, 12, 1.7),
        group('longeye', 2, LANE.roofRight, 10, 5),
      ],
    },
    {
      groups: [
        group('longeye', 2, LANE.roofLeft, 0, 4),
        group('longeye', 1, LANE.roofRight, 3, 1),
        group('bulwark', 2, LANE.groundRight, 0, 4),
        group('bulwark', 1, LANE.groundLeft, 6, 1),
        group('dreg', 6, LANE.groundLeft, 1, 1.25),
        group('dreg', 5, LANE.groundRight, 5, 1.25),
        group('pallbearer', 3, LANE.air, 6, 2.8),
        group('tick', 4, LANE.crawl, 9, 1.8),
      ],
    },
    {
      groups: [
        group('broodhauler', 1, LANE.groundLeft, 0, 1),
        group('tick', 6, LANE.crawl, 2, 1.7),
        group('whirr', 8, LANE.groundRight, 3, 0.55),
        group('whirr', 6, LANE.groundLeft, 10, 0.55),
        group('dreg', 6, LANE.roofRight, 5, 1.4),
        group('longeye', 2, LANE.roofLeft, 8, 3.6),
        group('bulwark', 1, LANE.groundRight, 12, 1),
        group('pallbearer', 2, LANE.air, 9, 2.6),
      ],
    },
    {
      groups: [
        group('bulwark', 2, LANE.groundLeft, 0, 4.5),
        group('bulwark', 2, LANE.groundRight, 3, 4.5),
        group('broodhauler', 1, LANE.groundRight, 8, 1),
        group('pallbearer', 4, LANE.air, 2, 2.4),
        group('dreg', 7, LANE.groundLeft, 4, 1.15),
        group('dreg', 6, LANE.roofRight, 6, 1.3),
        group('tick', 6, LANE.crawl, 10, 1.5),
        group('longeye', 3, LANE.roofLeft, 5, 3.5),
        group('longeye', 3, LANE.roofRight, 12, 3.5),
      ],
    },
    {
      boss: 'glacis',
      groups: [
        group('dreg', 8, LANE.groundLeft, 3, 1.4),
        group('whirr', 10, LANE.groundRight, 12, 0.65),
        group('dreg', 5, LANE.roofLeft, 8, 1.7),
        group('pallbearer', 4, LANE.air, 14, 2.8),
        group('tick', 5, LANE.crawl, 18, 1.9),
        group('bulwark', 2, LANE.groundLeft, 22, 5),
        group('longeye', 2, LANE.roofRight, 10, 6),
        group('dreg', 2, LANE.roofRight, 20, 2),
      ],
    },
  ],
  props: [
    { sprite: 'radioMast', x: 150, y: ROOF, layer: 'back' },
    { sprite: 'weatherVane', x: 424, y: ROOF, layer: 'back' },
    { sprite: 'floodLamp', x: 672, y: ROOF, layer: 'back' },
    { sprite: 'heatVent', x: 1176, y: ROOF, layer: 'back' },
    { sprite: 'floodLamp', x: 1440, y: ROOF, layer: 'back', flip: true },
    { sprite: 'radioMast', x: 1690, y: ROOF, layer: 'back', flip: true },
    { sprite: 'supplyCrate', x: 136, y: GROUND, layer: 'back' },
    { sprite: 'fuelDrum', x: 368, y: GROUND, layer: 'back' },
    { sprite: 'heatVent', x: 632, y: GROUND, layer: 'back' },
    { sprite: 'supplyCrate', x: 1152, y: GROUND, layer: 'back', flip: true },
    { sprite: 'markerPole', x: 1416, y: GROUND, layer: 'back' },
    { sprite: 'fuelDrum', x: 1672, y: GROUND, layer: 'back' },
    { sprite: 'iceSpire', x: 52, y: ROOF, layer: 'front' },
    { sprite: 'iceSpire', x: 1748, y: ROOF, layer: 'front', flip: true },
    { sprite: 'markerPole', x: 56, y: GROUND, layer: 'front' },
  ],
  lights: [
    { x: CORE_X, y: 250, radius: 170, color: 0x7dffc8, intensity: 1, flicker: 0.1 },
    { x: 232, y: 300, radius: 80, color: 0xffb46a, intensity: 0.6, flicker: 0.15 },
    { x: 504, y: 300, radius: 80, color: 0xffb46a, intensity: 0.6, flicker: 0.15 },
    { x: 1288, y: 300, radius: 80, color: 0xffb46a, intensity: 0.6, flicker: 0.15 },
    { x: 1560, y: 300, radius: 80, color: 0xffb46a, intensity: 0.6, flicker: 0.15 },
    { x: 672, y: 160, radius: 110, color: 0xcfeaff, intensity: 0.7, flicker: 0.05 },
    { x: 1440, y: 160, radius: 110, color: 0xcfeaff, intensity: 0.7, flicker: 0.05 },
    { x: 150, y: 150, radius: 140, color: 0xa07dff, intensity: 0.45, flicker: 0.2 },
    { x: 1690, y: 150, radius: 140, color: 0xa07dff, intensity: 0.45, flicker: 0.2 },
  ],
  palette: {
    ambient: 0x7f9fd0,
    ambientIntensity: 0.7,
    keyLight: 0x86ffc9,
    keyLightIntensity: 0.5,
    keyLightAngle: -1.1,
    fogNear: 0x16284a,
    fogFar: 0x5a3f8f,
    fogDensity: 0.4,
    accent: 0x8fe6ff,
  },
  parTimeSeconds: 480,
  musicTrack: 'tern',
};
