import type { TurretKind } from '@shared/constants';
import type { ArtJob } from '../types';
import {
  describeCells,
  NO_EFFECTS,
  PROPS_RULES,
  STYLE_REFERENCE,
  STYLE_REFERENCE_NOTE,
  WIDE_CANVAS,
} from './enemies';
import { BACKDROP_MAGENTA, gridLayout, PALETTE_WORLD, STYLE_PIXEL } from './style';

interface PropPiece {
  name: string;
  height: number;
  look: string;
}

const TURRET_COLS = 3;
const TURRET_ROWS = 2;
const TURRET_NAMES = ['head1', 'head2', 'head3', 'base1', 'base2', 'base3'];
const TURRET_HEIGHTS = [14, 17, 20, 12, 14, 16];

const TURRET_LOOK =
  'Turrets are built by the heroes from salvaged parts: steel-blue and pale grey armour plating with bolted panels and dark navy outlines, plus one bright saturated core colour for this turret kind, drawn as flat bright shapes.';

const HEAD_ROW =
  'The top row is the head alone, with no base under it, at upgrade level 1, level 2 and level 3.';

const HEAD_AIMED =
  'Every head is drawn exactly side-on and perfectly horizontal, pointing RIGHT, with a round pivot hub near the centre of the piece, because the game engine rotates it around that hub.';

const HEAD_UPRIGHT =
  'Every head is drawn upright, exactly as it stands on top of a floor-mounted base: a flat mounting plug at the bottom centre and its tip at the top. It stands perfectly vertical, does not lean and is symmetrical left to right. Every head is short: from the top of its tip to the bottom of its mounting plug it is no taller than one third of the image height, so it floats in the middle of the top half of the image with empty background above and below it, and nothing in the top row comes near the horizontal middle line of the image.';

const BASE_ROW =
  'The bottom row is the mounting base alone, with nothing mounted on it, at upgrade level 1, level 2 and level 3. Every base is drawn upright as a floor mount: a flat foot along the bottom and an empty round mounting collar on top. All six pieces clearly belong to the same turret.';

const TURRET_GRID =
  'Higher levels show their upgrade through extra parts, extra armour and a brighter core, NOT through size: the level 3 piece is drawn no bigger on the sheet than the level 1 piece, because the game scales the pieces later. Picture the canvas cut into six equal boxes, three across and two down. Exactly one piece sits in the middle of each box and fits inside the middle two thirds of that box in both width and height, so a wide band of empty background runs along every box edge, including the horizontal middle line of the image between the two rows.';

interface TurretSheet {
  kind: TurretKind;
  summary: string;
  headPose: string;
  heads: string[];
  bases: string[];
}

const TURRET_SHEETS: TurretSheet[] = [
  {
    kind: 'pulse',
    summary: 'The turret is the PULSE GUN, a compact twin-rail energy gun with a plasma cyan core.',
    headPose: HEAD_AIMED,
    heads: [
      'a small boxy receiver with a round bright cyan core window in its side and one pair of flat parallel rails pointing right, one above the other with a slot between them.',
      'the same gun upgraded: two pairs of rails stacked (four rails in total), a brighter cyan core window and an armour plate on top of the receiver.',
      'the same gun fully upgraded: a rotary cluster of six short barrels around a central axis pointing right, the brightest cyan core window, and an angled shield plate above and below the receiver.',
    ],
    bases: [
      'a short narrow pedestal on a flat foot plate.',
      'the same pedestal with two bracing struts and an armoured skirt.',
      'the same pedestal with four clamp feet, side armour plates and a thin bright cyan status strip.',
    ],
  },
  {
    kind: 'mortar',
    summary:
      'The turret is the MORTAR, a stubby wide-bore shell launcher with an amber core. The launcher tube is drawn lying perfectly horizontal with its open muzzle at the right end, because the engine tilts it upward.',
    headPose: HEAD_AIMED,
    heads: [
      'a short, fat launcher tube with a thick muzzle ring at the right end, a rounded breech at the left end with a small bright amber core window, and a trunnion pin at the middle.',
      'the same launcher upgraded: two reinforcing bands around the barrel, a heavier breech and a brighter amber core window.',
      'the same launcher fully upgraded: three reinforcing bands around the barrel, an armoured breech, the brightest amber core window and a round ammunition drum tucked close under the breech.',
    ],
    bases: [
      'a low block with a U-shaped yoke of two upright cheeks on top to cradle the barrel.',
      'the same block with a recoil piston on each side of the yoke and bolted corner plates.',
      'the same block with a thick armoured yoke, four short stabiliser feet and a thin bright amber status strip.',
    ],
  },
  {
    kind: 'coil',
    summary:
      'The turret is the ARC COIL, a tall lightning coil spire with a violet orb on top. The orb is bright blue-violet (close to #B05CFF, clearly bluer than the background colour) and sits inside a dark steel ring so the violet never touches the background. Violet is the only bright colour on this turret: the gaps between the rings are dark steel and are not lit, and there is no cyan anywhere.',
    headPose: HEAD_UPRIGHT,
    heads: [
      'a tapering vertical rod wound with three thick stacked steel rings, with a bright violet orb on top.',
      'the same spire upgraded: four thinner stacked rings, a brighter violet orb, and two short prongs rising past the orb, one on its left and one on its right.',
      'the same spire fully upgraded: five thin stacked rings, the brightest violet orb held between four curved prongs, and an armoured collar at the bottom.',
    ],
    bases: [
      'a squat insulator stack of two ribbed discs on a flat foot plate.',
      'the same stack with three ribbed discs and two bracing fins.',
      'the same stack with four ribbed discs, armour plates, four clamp feet and a thin bright violet status strip.',
    ],
  },
  {
    kind: 'barrier',
    summary:
      'The turret is the BARRIER NODE, a squat energy wall emitter post with a toxic green lens.',
    headPose: HEAD_UPRIGHT,
    heads: [
      'a short thick emitter block with a round bright green lens at its centre and two blunt prongs pointing straight up like a tuning fork.',
      'the same emitter upgraded: an armoured collar, a brighter green lens and three prongs pointing straight up.',
      'the same emitter fully upgraded: armoured shoulder plates, the brightest green lens and four prongs pointing straight up.',
    ],
    bases: [
      'a short thick post on a flat foot.',
      'the same post with an armoured skirt and two anchor bolts.',
      'the same post with four anchor clamps, side plates and a thin bright green status strip.',
    ],
  },
];

function turretJob(sheet: TurretSheet): ArtJob {
  const id = `turret-${sheet.kind}`;
  const cells = [
    ...sheet.heads.map((look, index) => `head, level ${index + 1}: ${look}`),
    ...sheet.bases.map((look, index) => `base, level ${index + 1}: ${look}`),
  ];
  return {
    id,
    prompt: `Props sheet for an original video game: the parts of one defence turret at three upgrade levels, as six separate pieces. ${STYLE_PIXEL} ${STYLE_REFERENCE_NOTE} ${sheet.summary} ${TURRET_LOOK} ${WIDE_CANVAS} ${gridLayout(TURRET_COLS, TURRET_ROWS)} ${HEAD_ROW} ${sheet.headPose} ${BASE_ROW} ${describeCells(cells)} ${TURRET_GRID} ${PROPS_RULES} ${NO_EFFECTS} ${BACKDROP_MAGENTA}`,
    refs: [STYLE_REFERENCE],
    process: {
      type: 'props',
      set: id,
      cols: TURRET_COLS,
      rows: TURRET_ROWS,
      names: TURRET_NAMES,
      heights: TURRET_HEIGHTS,
    },
  };
}

const FIELD_COLS = 4;
const FIELD_ROWS = 2;

const FIELD_PIECES: PropPiece[] = [
  {
    name: 'pod',
    height: 46,
    look: 'a drop pod in free fall: a heavy bullet-shaped steel capsule seen from the side, upright with its blunt heat-shield nose pointing down, scorched black and rust-orange around the nose, four small air-brake fins at the top and bolted hatch seams down its side. No flames and no smoke.',
  },
  {
    name: 'podOpen',
    height: 46,
    look: 'the same pod after landing, at the same height: standing upright on its nose, the hatch panels split open and folded outward to both sides like petals, the inside empty and dark.',
  },
  {
    name: 'crystalSmall',
    height: 8,
    look: 'a small energy crystal: one single pointed shard, bright cyan with a gold-yellow facet, drawn large and simple.',
  },
  {
    name: 'crystalLarge',
    height: 13,
    look: 'a large energy crystal: a cluster of one tall central shard and two shorter shards, bright cyan with gold-yellow facets, drawn large and simple.',
  },
  {
    name: 'beacon',
    height: 22,
    look: 'a short revive beacon planted upright: a pointed stake foot at the bottom, a short steel post with two small side fins, and a caged lamp on top lit bright gold-white.',
  },
  {
    name: 'socket',
    height: 8,
    look: 'a turret build pad seen exactly from the side: a low, wide hexagonal steel platform much wider than it is tall, with bevelled ends and bolts, and a bright cyan ring set into its top surface, seen edge-on as a thin bright band.',
  },
  {
    name: 'shell',
    height: 7,
    look: 'a mortar shell drawn horizontal with its nose pointing right: a fat teardrop body of dark steel with a pointed nose, an amber band around the middle and four tail fins at the left end.',
  },
  {
    name: 'grenade',
    height: 7,
    look: 'a hand-thrown charge: a stubby ribbed steel canister with a round cap, a small pull ring and a crimson band.',
  },
];

const FIELD_JOB: ArtJob = {
  id: 'field',
  prompt: `Props sheet for an original video game: eight separate battlefield objects. ${STYLE_PIXEL} ${STYLE_REFERENCE_NOTE} ${PALETTE_WORLD} Bright parts are drawn as flat bright saturated shapes. ${WIDE_CANVAS} ${gridLayout(FIELD_COLS, FIELD_ROWS)} ${describeCells(FIELD_PIECES.map((piece) => piece.look))} Each object is drawn large and fills about two thirds of its cell. ${PROPS_RULES} ${NO_EFFECTS} ${BACKDROP_MAGENTA}`,
  refs: [STYLE_REFERENCE],
  process: {
    type: 'props',
    set: 'field',
    cols: FIELD_COLS,
    rows: FIELD_ROWS,
    names: FIELD_PIECES.map((piece) => piece.name),
    heights: FIELD_PIECES.map((piece) => piece.height),
  },
};

const CORE_COLS = 2;
const CORE_ROWS = 2;
const CORE_HEIGHT = 76;

const CORE_PIECES: PropPiece[] = [
  {
    name: 'coreHealthy',
    height: CORE_HEIGHT,
    look: 'healthy: the sphere has a smooth unbroken shell and shines bright gold-white, the cradle and crawler are intact.',
  },
  {
    name: 'coreDamaged',
    height: CORE_HEIGHT,
    look: 'damaged: a few dark cracks run across the shell, the sphere is a dimmer amber-gold, three or four small yellow spark pixels sit on one crack, and one cradle arm is dented.',
  },
  {
    name: 'coreCritical',
    height: CORE_HEIGHT,
    look: 'critical: deep jagged cracks cover the whole shell, the shell has gone dark and the cracks burn red-orange, one cradle arm is bent outward and crawler plating is torn.',
  },
  {
    name: 'coreDead',
    height: CORE_HEIGHT,
    look: 'dead: the sphere is cold dark grey with no light at all, split open with a large wedge missing, the cradle arms hang slack and every lamp on the crawler is off.',
  },
];

const CORE_JOB: ArtJob = {
  id: 'core',
  prompt: `Props sheet for an original video game: the same machine in four states of damage. ${STYLE_PIXEL} ${STYLE_REFERENCE_NOTE} The machine is the HEARTH CORE, the last fusion heart, seen from the side: a large fusion sphere held in a cradle of three curved steel arms that rise from a heavy, wide tracked crawler base with armoured skirts. The sphere makes up about half of the total height. The steel is cold steel-blue and grey with rust at the edges and dark navy outlines. The image is a square canvas. ${gridLayout(CORE_COLS, CORE_ROWS)} ${describeCells(CORE_PIECES.map((piece) => piece.look))} The crawler base and cradle keep the same size, shape and position in all four cells, and only the damage changes. The machine is taller than it is wide and fills about four fifths of the cell height. ${PROPS_RULES} Light is shown only with flat bright colours on the machine itself: no glow halos, no light rays, no smoke, no ground and no shadows. ${BACKDROP_MAGENTA}`,
  refs: [STYLE_REFERENCE],
  process: {
    type: 'props',
    set: 'core',
    cols: CORE_COLS,
    rows: CORE_ROWS,
    names: CORE_PIECES.map((piece) => piece.name),
    heights: CORE_PIECES.map((piece) => piece.height),
  },
};

const EXPLOSION_COLS = 4;
const EXPLOSION_ROWS = 2;
const EXPLOSION_ANIMATION = 'burst';
const EXPLOSION_PEAK_HEIGHT = 48;
const EXPLOSION_FIRST_FRAME_RAW_HEIGHT = 143;
const EXPLOSION_PEAK_FRAME_RAW_HEIGHT = 378;

const EXPLOSION_FRAMES = [
  'the first flash: a small bright white starburst with a pale yellow rim at the centre of the cell.',
  'the flash swelling into a medium round fireball with a white core and a yellow rim.',
  'a large fireball close to full size: a white-yellow core inside an orange body with a ragged edge.',
  'the fireball at its largest, filling about four fifths of the cell height: orange and deep red, with dark grey-brown smoke starting to curl at the edges.',
  'the fireball breaking apart: orange-red tongues between dark grey-brown smoke puffs, the centre starting to open.',
  'a ring of dark smoke puffs with a few last orange embers, the centre empty so the flat background shows through.',
  'a thinner, broken ring of grey smoke puffs with wide gaps between them.',
  'only a few small pale grey smoke wisps left where the ring was.',
];

const EXPLOSION_JOB: ArtJob = {
  id: 'fx-explosion',
  prompt: `Animation sprite sheet for an original video game effect: eight frames of one explosion, from the first flash to a fading smoke ring. ${STYLE_PIXEL} ${STYLE_REFERENCE_NOTE} The explosion uses only white, pale yellow, orange, deep red and dark grey-brown smoke, with no pink, no purple and no magenta anywhere inside it. It is built from hard-edged opaque pixel clusters in flat colours: no soft glow, no transparency, no blur. ${WIDE_CANVAS} ${gridLayout(EXPLOSION_COLS, EXPLOSION_ROWS)} ${describeCells(EXPLOSION_FRAMES)} Every frame is centred on the same point in the middle of its own grid cell, is drawn at the same scale, keeps clear empty margin on all sides and never touches a neighbouring frame. Draw only the explosion: no debris, no ground, no shadows and no light rays. ${BACKDROP_MAGENTA}`,
  refs: [STYLE_REFERENCE],
  process: {
    type: 'sheet',
    set: 'fx-explosion',
    cols: EXPLOSION_COLS,
    rows: EXPLOSION_ROWS,
    emissive: { minSaturation: 0, fullSaturation: 0, maxShare: 1 },
    cells: EXPLOSION_FRAMES.map(() => EXPLOSION_ANIMATION),
    bodyHeight: EXPLOSION_PEAK_HEIGHT,
    scaleAdjust: EXPLOSION_FIRST_FRAME_RAW_HEIGHT / EXPLOSION_PEAK_FRAME_RAW_HEIGHT,
    anchor: 'center',
    fps: { [EXPLOSION_ANIMATION]: 20 },
    loop: { [EXPLOSION_ANIMATION]: false },
  },
};

export const TURRETS_JOBS: ArtJob[] = [
  ...TURRET_SHEETS.map(turretJob),
  FIELD_JOB,
  CORE_JOB,
  EXPLOSION_JOB,
];
