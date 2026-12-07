import type { StageDef } from '../types/stage';
import { createGrid, fill, gridRows, group, point, socket } from './builder';

const COLUMNS = 60;
const ROWS = 45;
const DECK = 160;
const DECK_UNDERSIDE = 176;
const TIER_ONE = 224;
const TIER_TWO = 288;
const TETHER_FOOT = 304;
const TIER_THREE = 352;
const CORE_DECK = 416;
const RAMP_HIGH = 480;
const RAMP_MID = 544;
const RAMP_LOW = 608;
const FLOOR = 672;
const CORE_X = 480;

const LANE = {
  gateLeft: 0,
  gateRight: 1,
  hatch: 2,
  airLeft: 3,
  airRight: 4,
  crawl: 5,
} as const;

const grid = createGrid(COLUMNS, ROWS);
fill(grid, 6, 21, 2, 21, ':');
fill(grid, 20, 11, 2, 31, ':');
fill(grid, 38, 11, 2, 31, ':');
fill(grid, 52, 11, 2, 31, ':');
fill(grid, 0, 42, COLUMNS, 3, '#');
fill(grid, 0, 10, COLUMNS, 1, '#');
fill(grid, 12, 10, 4, 1, '.');
fill(grid, 6, 11, 2, 10, '#');
fill(grid, 29, 11, 2, 8, '#');
fill(grid, 12, 14, 13, 1, '=');
fill(grid, 16, 18, 12, 1, '=');
fill(grid, 8, 22, 12, 1, '=');
fill(grid, 39, 14, 12, 1, '=');
fill(grid, 33, 18, 11, 1, '=');
fill(grid, 40, 22, 12, 1, '=');
fill(grid, 22, 26, 16, 3, '#');
fill(grid, 5, 30, 17, 1, '=');
fill(grid, 38, 30, 17, 1, '=');
fill(grid, 3, 34, 7, 1, '=');
fill(grid, 51, 34, 6, 1, '=');
fill(grid, 5, 38, 7, 1, '=');
fill(grid, 50, 38, 5, 1, '=');
fill(grid, 16, 38, 2, 4, '#');
fill(grid, 48, 38, 2, 4, '#');

export const SKYHOOK: StageDef = {
  id: 'skyhook',
  index: 3,
  name: 'SKYHOOK SPINDLE',
  subtitle: 'The broken elevator',
  briefing:
    'The crawler rides a dead orbital elevator above the clouds. Hold the Hearth Core on the mid deck while the lift motors spin up.',
  rows: gridRows(grid),
  lanes: [
    {
      kind: 'ground',
      points: [
        point(-24, FLOOR),
        point(60, FLOOR, 'hop'),
        point(88, RAMP_LOW),
        point(184, RAMP_LOW, 'hop'),
        point(152, RAMP_MID),
        point(64, RAMP_MID, 'hop'),
        point(88, RAMP_HIGH),
        point(330, RAMP_HIGH, 'hop'),
        point(362, CORE_DECK),
        point(CORE_X - 30, CORE_DECK),
      ],
    },
    {
      kind: 'ground',
      points: [
        point(984, FLOOR),
        point(900, FLOOR, 'hop'),
        point(872, RAMP_LOW),
        point(808, RAMP_LOW, 'hop'),
        point(832, RAMP_MID),
        point(896, RAMP_MID, 'hop'),
        point(872, RAMP_HIGH),
        point(630, RAMP_HIGH, 'hop'),
        point(598, CORE_DECK),
        point(CORE_X + 30, CORE_DECK),
      ],
    },
    {
      kind: 'ground',
      points: [
        point(-24, DECK),
        point(192, DECK, 'drop'),
        point(224, TIER_ONE),
        point(392, TIER_ONE, 'hop'),
        point(430, TIER_TWO),
        point(264, TIER_TWO, 'hop'),
        point(160, TIER_THREE),
        point(312, TIER_THREE, 'hop'),
        point(CORE_X - 26, 384),
      ],
    },
    {
      kind: 'air',
      points: [point(-30, 640), point(220, 560), point(290, 400), point(CORE_X - 28, 378)],
    },
    {
      kind: 'air',
      points: [point(990, 240), point(700, 262), point(CORE_X + 30, 372)],
    },
    {
      kind: 'crawl',
      points: [
        point(984, DECK_UNDERSIDE),
        point(496, DECK_UNDERSIDE),
        point(496, TETHER_FOOT),
        point(464, TETHER_FOOT, 'drop'),
        point(CORE_X - 40, 400),
      ],
    },
  ],
  sockets: [
    socket(104, RAMP_MID, 'floor', LANE.gateLeft),
    socket(200, RAMP_HIGH, 'floor', LANE.gateLeft),
    socket(352, 440, 'wallRight', LANE.gateLeft),
    socket(856, RAMP_MID, 'floor', LANE.gateRight),
    socket(760, RAMP_HIGH, 'floor', LANE.gateRight),
    socket(608, 440, 'wallLeft', LANE.gateRight),
    socket(560, CORE_DECK, 'floor', LANE.gateRight),
    socket(120, DECK, 'floor', LANE.hatch),
    socket(300, DECK_UNDERSIDE, 'ceiling', LANE.hatch),
    socket(128, 300, 'wallLeft', LANE.hatch),
    socket(464, 232, 'wallRight', LANE.hatch),
    socket(360, TIER_TWO, 'floor', LANE.hatch),
    socket(250, TIER_THREE, 'floor', LANE.airLeft),
    socket(400, CORE_DECK, 'floor', LANE.airLeft),
    socket(680, TIER_ONE, 'floor', LANE.airRight),
    socket(620, TIER_TWO, 'floor', LANE.airRight),
    socket(496, 272, 'wallLeft', LANE.crawl),
    socket(700, DECK_UNDERSIDE, 'ceiling', LANE.crawl),
  ],
  core: { x: CORE_X, y: CORE_DECK },
  heroSpawns: [
    { x: 440, y: CORE_DECK },
    { x: 520, y: CORE_DECK },
    { x: 424, y: CORE_DECK },
    { x: 536, y: CORE_DECK },
  ],
  bossAnchor: { x: 528, y: FLOOR, facing: -1 },
  midBossAnchor: { x: 540, y: DECK, facing: -1 },
  waves: [
    {
      groups: [
        group('dreg', 5, LANE.gateLeft, 0, 1.4),
        group('dreg', 5, LANE.gateRight, 2, 1.4),
        group('pallbearer', 2, LANE.airLeft, 5, 3),
        group('pallbearer', 2, LANE.airRight, 8, 3),
      ],
    },
    {
      groups: [
        group('dreg', 6, LANE.gateLeft, 0, 1.3),
        group('whirr', 8, LANE.gateRight, 3, 0.7),
        group('dreg', 5, LANE.hatch, 2, 1.6),
        group('longeye', 1, LANE.hatch, 10, 1),
        group('pallbearer', 3, LANE.airRight, 4, 2.6),
        group('pallbearer', 3, LANE.airLeft, 8, 2.6),
        group('tick', 3, LANE.crawl, 6, 2),
      ],
    },
    {
      groups: [
        group('bulwark', 1, LANE.gateLeft, 0, 1),
        group('dreg', 6, LANE.gateLeft, 2, 1.25),
        group('whirr', 8, LANE.gateRight, 4, 0.6),
        group('longeye', 2, LANE.hatch, 3, 4),
        group('pallbearer', 4, LANE.airLeft, 2, 2.4),
        group('pallbearer', 4, LANE.airRight, 7, 2.4),
        group('tick', 4, LANE.crawl, 8, 1.8),
        group('dreg', 4, LANE.gateRight, 10, 1.4),
      ],
    },
    {
      groups: [
        group('longeye', 1, LANE.gateLeft, 0, 1),
        group('longeye', 1, LANE.gateRight, 2, 1),
        group('longeye', 2, LANE.hatch, 4, 3.5),
        group('pallbearer', 5, LANE.airLeft, 1, 2.2),
        group('pallbearer', 5, LANE.airRight, 4, 2.2),
        group('dreg', 7, LANE.gateLeft, 3, 1.2),
        group('dreg', 7, LANE.gateRight, 5, 1.2),
        group('whirr', 4, LANE.hatch, 9, 0.6),
        group('tick', 4, LANE.crawl, 10, 1.8),
      ],
    },
    {
      boss: 'gantryHawk',
      groups: [
        group('dreg', 7, LANE.gateLeft, 2, 1.4),
        group('whirr', 9, LANE.gateRight, 6, 0.75),
        group('pallbearer', 4, LANE.airLeft, 8, 2.8),
        group('tick', 5, LANE.crawl, 10, 2),
        group('dreg', 5, LANE.hatch, 12, 1.6),
        group('longeye', 3, LANE.hatch, 14, 4),
      ],
    },
    {
      groups: [
        group('bulwark', 2, LANE.gateRight, 0, 4),
        group('bulwark', 1, LANE.gateLeft, 4, 1),
        group('longeye', 2, LANE.hatch, 0, 3.5),
        group('longeye', 2, LANE.gateLeft, 6, 4),
        group('pallbearer', 5, LANE.airRight, 2, 2.2),
        group('pallbearer', 4, LANE.airLeft, 6, 2.2),
        group('dreg', 7, LANE.gateRight, 3, 1.2),
        group('whirr', 8, LANE.gateLeft, 8, 0.55),
        group('tick', 5, LANE.crawl, 5, 1.6),
      ],
    },
    {
      groups: [
        group('broodhauler', 1, LANE.gateLeft, 0, 1),
        group('pallbearer', 6, LANE.airLeft, 1, 2),
        group('pallbearer', 6, LANE.airRight, 4, 2),
        group('longeye', 3, LANE.hatch, 2, 3.2),
        group('longeye', 2, LANE.gateRight, 6, 3.6),
        group('whirr', 9, LANE.gateRight, 3, 0.5),
        group('dreg', 7, LANE.gateLeft, 5, 1.2),
        group('dreg', 4, LANE.hatch, 9, 1.4),
        group('tick', 5, LANE.crawl, 7, 1.5),
      ],
    },
    {
      groups: [
        group('bulwark', 2, LANE.gateLeft, 0, 4.5),
        group('bulwark', 2, LANE.gateRight, 3, 4.5),
        group('broodhauler', 1, LANE.gateRight, 8, 1),
        group('pallbearer', 6, LANE.airLeft, 2, 1.9),
        group('pallbearer', 6, LANE.airRight, 5, 1.9),
        group('longeye', 3, LANE.hatch, 1, 3),
        group('longeye', 2, LANE.gateLeft, 7, 3.4),
        group('longeye', 2, LANE.gateRight, 10, 3.4),
        group('dreg', 7, LANE.hatch, 4, 1.2),
        group('whirr', 8, LANE.gateLeft, 9, 0.5),
        group('tick', 6, LANE.crawl, 6, 1.4),
      ],
    },
    {
      boss: 'zenith',
      groups: [
        group('dreg', 8, LANE.gateLeft, 3, 1.3),
        group('whirr', 10, LANE.gateRight, 10, 0.6),
        group('pallbearer', 5, LANE.airLeft, 6, 2.6),
        group('pallbearer', 5, LANE.airRight, 12, 2.6),
        group('longeye', 3, LANE.hatch, 8, 5),
        group('dreg', 6, LANE.hatch, 14, 1.5),
        group('tick', 6, LANE.crawl, 16, 1.8),
        group('bulwark', 2, LANE.gateRight, 20, 5),
        group('longeye', 2, LANE.gateLeft, 18, 6),
        group('whirr', 3, LANE.gateLeft, 22, 0.8),
      ],
    },
  ],
  props: [
    { sprite: 'antennaArray', x: 360, y: DECK, layer: 'back' },
    { sprite: 'tetherAnchor', x: 480, y: DECK, layer: 'back' },
    { sprite: 'solarPanel', x: 640, y: DECK, layer: 'back' },
    { sprite: 'warningBeacon', x: 840, y: DECK, layer: 'back' },
    { sprite: 'brokenStrut', x: 780, y: TIER_ONE, layer: 'back', flip: true },
    { sprite: 'ventStack', x: 180, y: TIER_THREE, layer: 'back' },
    { sprite: 'cableSpool', x: 700, y: TIER_THREE, layer: 'back' },
    { sprite: 'ventStack', x: 800, y: TIER_THREE, layer: 'back' },
    { sprite: 'warningBeacon', x: 120, y: RAMP_HIGH, layer: 'back' },
    { sprite: 'ventStack', x: 840, y: RAMP_HIGH, layer: 'back' },
    { sprite: 'cargoPod', x: 340, y: FLOOR, layer: 'back' },
    { sprite: 'cableSpool', x: 480, y: FLOOR, layer: 'back' },
    { sprite: 'brokenStrut', x: 700, y: FLOOR, layer: 'back' },
    { sprite: 'brokenStrut', x: 56, y: FLOOR, layer: 'front' },
    { sprite: 'cargoPod', x: 906, y: FLOOR, layer: 'front', flip: true },
  ],
  lights: [
    { x: CORE_X, y: 370, radius: 150, color: 0xfff2c0, intensity: 1, flicker: 0.08 },
    { x: 900, y: 300, radius: 220, color: 0xff9a4a, intensity: 0.5, flicker: 0.03 },
    { x: 840, y: 130, radius: 60, color: 0xff5a3a, intensity: 0.7, flicker: 0.5 },
    { x: 120, y: 450, radius: 60, color: 0xff5a3a, intensity: 0.7, flicker: 0.5 },
    { x: 360, y: 130, radius: 100, color: 0xcfe0ff, intensity: 0.55, flicker: 0.05 },
    { x: 80, y: 640, radius: 90, color: 0x9fc0ff, intensity: 0.5, flicker: 0.1 },
    { x: 880, y: 640, radius: 90, color: 0x9fc0ff, intensity: 0.5, flicker: 0.1 },
    { x: CORE_X, y: 300, radius: 70, color: 0xffd27a, intensity: 0.6, flicker: 0.1 },
  ],
  palette: {
    ambient: 0x8f9fc8,
    ambientIntensity: 0.72,
    keyLight: 0xffa860,
    keyLightIntensity: 0.6,
    keyLightAngle: 0.3,
    fogNear: 0x2a2f5a,
    fogFar: 0xc8785a,
    fogDensity: 0.35,
    accent: 0xffd27a,
  },
  parTimeSeconds: 470,
  musicTrack: 'skyhook',
};
