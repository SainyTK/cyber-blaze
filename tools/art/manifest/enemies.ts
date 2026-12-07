import type { EnemyKind } from '@shared/constants';
import type { ArtJob, SheetProcess } from '../types';
import { BACKDROP_MAGENTA, gridLayout, SHEET_RULES, STYLE_PIXEL } from './style';

export const STYLE_REFERENCE = 'hero-kestrel-concept';

export const STYLE_REFERENCE_NOTE =
  'The attached image shows a different character from the same game. Use it ONLY as the reference for art style, pixel size, outline weight and shading. The subject here is completely different: do not draw that character or any part of it.';

export const NO_EFFECTS =
  'Draw only the solid object itself: no motion trails, no speed lines, no muzzle flashes, no bullets, no sparks, no smoke, no glow halos, no light rays, no ground and no shadows.';

export const PROPS_RULES =
  'Every piece is a separate object centred in its own grid cell with clear empty margin on all sides, and never touches or overlaps a neighbouring piece.';

export const WIDE_CANVAS = 'The image is a wide landscape canvas, twice as wide as it is tall.';

export function describeCells(descriptions: string[]): string {
  return descriptions.map((description, index) => `Cell ${index + 1}: ${description}`).join(' ');
}

const ENEMY_COLS = 4;
const ENEMY_ROWS = 2;
const ENEMY_CELLS = ['move', 'move', 'move', 'move', 'attack', 'attack', 'hurt', 'hurt'];
const ATTACK_FPS = 12;
const HURT_FPS = 10;

const CASTBORN_LOOK =
  'It is a Castborn, a mass-produced war machine from an abandoned foundry: dull gunmetal grey and rust-brown plating, worn, dented and unpainted, with dark navy outlines. Its only bright colour is its eye, drawn as a flat bright saturated shape.';

const ENEMY_SHEET_LAYOUT =
  'The top row is four evenly spaced frames of one looping movement cycle. The bottom row is two attack frames followed by two hurt frames. The same machine with the same design, proportions and colours appears in all eight cells. Leave a wide gutter of empty background between neighbouring frames: even the widest and tallest pose stays well inside its own cell and never reaches the edge of the cell.';

interface EnemySheet {
  kind: EnemyKind;
  bodyHeight: number;
  anchor: NonNullable<SheetProcess['anchor']>;
  emissive?: SheetProcess['emissive'];
  moveFps: number;
  design: string;
  frames: string[];
}

const ENEMY_SHEETS: EnemySheet[] = [
  {
    kind: 'dreg',
    bodyHeight: 31,
    anchor: 'feet',
    moveFps: 10,
    design:
      'The enemy is the DREG, a hunched rifle trooper robot about three heads tall: a slab-like rectangular head with no visor and no face, only a single thin horizontal eye slit glowing bright red; a forward-hunched torso with heavy rounded shoulders; thin jointed arms; short thick legs with blocky feet; and a long plain rifle held low at the hip in both hands with the barrel pointing right. It fills about two thirds of the cell height.',
    frames: [
      'walk cycle, contact pose with the front leg stepped forward and the back leg trailing, the rifle level at the hip. Nothing rises above the top of the head.',
      'walk cycle, passing pose with the back leg lifted and swinging through under the body.',
      'walk cycle, contact pose with the other leg stepped forward.',
      'walk cycle, passing pose with the other leg lifted and swinging through.',
      'attack wind-up: feet planted wide and knees bent, the rifle raised from the hip to shoulder height and levelled to the right.',
      'attack recoil: the same planted stance, the rifle kicked back and tilted slightly upward, the torso rocked backward from the shot.',
      'hurt: struck from the front, the head and torso snapped backward, one foot lifting off the ground, the rifle jolted upward.',
      'hurt: staggering further back, the torso bent far backward, arms flung apart with the rifle held in one hand, the eye slit dimmed.',
    ],
  },
  {
    kind: 'whirr',
    bodyHeight: 16,
    anchor: 'feet',
    emissive: { hues: [[35, 65]] },
    moveFps: 14,
    design:
      'The enemy is the WHIRR, a fast rolling wheel drone seen exactly from the side, drawn large with simple bold shapes: one thick ring-shaped wheel standing upright like a tyre, with eight short triangular steel spikes evenly spaced around its outer rim; in the open centre of the ring sits a small round hub body held by three spokes, with one large round eye glowing bright amber-yellow that looks to the right. One section of the rim carries a rust-orange patch plate that shows how far the wheel has turned. It has no legs, no arms and no head. In the rolling frames the wheel with its spikes is only about half as tall as its cell. In the attack frames the spikes grow longer, but the whole drone with its spikes is still no wider than two thirds of its cell.',
    frames: [
      'rolling, the wheel a perfect circle, the rust-orange rim patch at the very top of the wheel.',
      'rolling, the wheel turned a quarter turn clockwise so the rust-orange patch is on the right side of the wheel. The hub and eye stay level.',
      'rolling, the wheel turned another quarter turn so the rust-orange patch is at the very bottom of the wheel.',
      'rolling, the wheel turned another quarter turn so the rust-orange patch is on the left side of the wheel.',
      'attack wind-up: the wheel squashed low and wide against the ground like a coiled spring, all eight spikes slid out to twice their length, the eye narrowed to a thin slit.',
      'attack lunge: the wheel stretched into a forward-leaning oval lunging to the right, the spikes at full length like a sawblade, the eye wide open.',
      'hurt: knocked backward, the ring bent out of round with a dent in its front, the hub jolted off-centre toward the back, the eye shrunk to a small dot.',
      'hurt: wobbling, the ring leaning over and seen partly edge-on as a narrow oval, two spikes bent, the eye dim and half closed.',
    ],
  },
  {
    kind: 'bulwark',
    bodyHeight: 42,
    anchor: 'feet',
    moveFps: 8,
    design:
      'The enemy is the BULWARK, a very wide, heavy trooper robot about three heads tall, with massive shoulders, a small low head and thick short legs. It carries a tall rectangular steel riot shield on its front side (the right side of the picture), standing on edge and covering its whole front from the ground up to just below its eye; a single round eye glowing bright red looks over the top edge of the shield. The shield is plain riveted steel with rust streaks and one narrow slot, with no emblem. Its rear arm ends in a heavy flanged mace head instead of a hand. The robot is drawn small enough that it stands only about half as tall as its cell and about half as wide: with the mace raised overhead or thrust forward at full reach, the whole figure including the mace still has empty background on every side inside its own cell.',
    frames: [
      'slow marching walk cycle, contact pose with the front leg stepped forward, the shield upright in front, the mace arm hanging low behind the body. Nothing rises above the top of the head.',
      'walk cycle, passing pose with the back leg lifted and swinging through, the shield still upright in front.',
      'walk cycle, contact pose with the other leg stepped forward, the shield upright in front.',
      'walk cycle, passing pose with the other leg lifted and swinging through, the shield upright in front.',
      'attack wind-up: feet planted, the shield pulled in close to the body, the mace arm raised high above and behind the head, the torso twisted back.',
      'attack strike: the mace arm swung forward and down over the top of the shield, fully extended to the right at chest height, the body lunging forward.',
      'hurt: rocked backward, the shield tilted back against the body, the head thrown back, one foot off the ground.',
      'hurt: staggered, the shield knocked up and outward so the torso is exposed, the body leaning far back, the eye dimmed.',
    ],
  },
  {
    kind: 'pallbearer',
    bodyHeight: 22,
    anchor: 'center',
    moveFps: 12,
    design:
      'The enemy is the PALLBEARER, a hovering bomber drone seen exactly from the side, about one and a half times as wide as it is tall, with no legs and no arms: a long flat wedge-shaped armoured hull; one rotor pod at the front end and one at the rear end, each a short upright cylinder with two solid steel rotor blades on top; a single round eye glowing bright orange on the front end of the hull (the right side of the picture); and a fat round-nosed dark iron bomb with a rust band, nearly as long as the hull, slung under the belly in two steel clamps. This machine has no feet: it hovers in the middle of every cell and fills about three quarters of the cell width.',
    frames: [
      'hovering level, the rotor blades spread to their full width.',
      'hovering a little higher in the cell, the rotor blades turned so they look half as wide.',
      'hovering level, the rotor blades turned edge-on so they look very short.',
      'hovering a little lower in the cell, the rotor blades turned so they look half as wide again.',
      'attack: the hull pitched nose-down, the two clamps swinging open, the bomb dropped a little lower and hanging from the rear clamp only.',
      'attack: the hull level and lifted, both clamps wide open and empty, the bomb gone.',
      'hurt: jolted, the hull pitched sharply nose-up, the bomb swung forward in its clamps, the eye shrunk to a small dot.',
      'hurt: lurching nose-down, one rotor stalled with its blades drooping, a hull plate bent loose, the bomb still in its clamps, the eye dim.',
    ],
  },
  {
    kind: 'tick',
    bodyHeight: 11,
    anchor: 'feet',
    moveFps: 12,
    design:
      'The enemy is the TICK, a small six-legged crawling mine seen from the side, drawn large with simple bold shapes and few details: a low smooth domed steel back like a beetle shell with one seam running over the middle of the dome, a flat underside, six short sharp jointed legs (the three near legs drawn clearly, the three far legs partly visible behind them), and one round warning light glowing bright toxic green on the front of the dome (the right side of the picture). It has no head, no arms and no weapon. It fills about two thirds of the cell width.',
    frames: [
      'scuttling crawl cycle: the front and rear near legs reaching forward, the middle near leg pushed back.',
      'crawl cycle: all legs passing under the body, the body one step higher.',
      'crawl cycle: the middle near leg reaching forward, the front and rear near legs pushed back.',
      'crawl cycle: all legs passing under the body again, the body one step higher.',
      'attack: stopped with all six legs planted wide and the body pressed low, the dome split along its seam into two halves that have lifted a little, a strip of bright toxic green core showing in the gap.',
      'attack: the two dome halves hinged fully open like raised wing cases, the bright toxic green core between them fully exposed and at its brightest, drawn as a flat bright shape.',
      'hurt: knocked up onto its rear legs, the front of the body thrown upward, the front legs flailing in the air.',
      'hurt: tipped over onto its back, legs curled inward above the body, the warning light dim.',
    ],
  },
  {
    kind: 'longeye',
    bodyHeight: 36,
    anchor: 'feet',
    moveFps: 10,
    design:
      'The enemy is the LONGEYE, a tall, thin sniper robot: long digitigrade legs bent backward at the hock like a bird, a narrow hunched torso, long thin arms, and a small head that is almost entirely one large round scope lens. The lens glows bright hot rose-pink (a warm reddish pink close to #FF2A6D, clearly redder than the background colour) and sits inside a thick dark steel rim so the pink never touches the background. It carries a very long, thin rifle with a long barrel, nearly as long as the robot is tall. The robot stands only a little over half as tall as its cell, so the whole rifle stays well inside the cell in every frame with empty background on both sides.',
    frames: [
      'stalking walk cycle, contact pose with the front leg stepped forward, the rifle carried level at waist height with the barrel pointing right. Nothing rises above the top of the head.',
      'walk cycle, passing pose with the back leg lifted and swinging through, the rifle level at the waist.',
      'walk cycle, contact pose with the other leg stepped forward, the rifle level at the waist.',
      'walk cycle, passing pose with the other leg lifted and swinging through, the rifle level at the waist.',
      'attack: dropping down onto one knee, the rifle lifting toward shoulder height.',
      'attack: kneeling on one knee and perfectly still, the rifle levelled horizontally to the right and braced against the shoulder, the scope eye lowered onto the sight line of the rifle.',
      'hurt: knocked upright and backward, the head snapped back, the rifle jerked up at an angle.',
      'hurt: staggering backward on buckling legs, the torso folded forward, the rifle hanging down in one hand, the eye dim.',
    ],
  },
  {
    kind: 'broodhauler',
    bodyHeight: 38,
    anchor: 'feet',
    moveFps: 8,
    design:
      'The enemy is the BROODHAULER, a stocky armoured carrier machine seen from the side with a short body and a high humped back: it is only about one and a half times as wide as it is tall, much shorter in length than a truck or a tank. It walks on six stubby thick legs (the three near legs drawn clearly). Its back is a tall open ribbed cargo cage that makes up more than half of the total height: a row of curved steel ribs arching high over a heap of round egg-like metal pods stacked two deep. A small blunt armoured head at the front (the right side of the picture) has a cluster of three small eyes glowing bright blue-violet (close to #B05CFF, clearly bluer than the background colour), each ringed with dark steel. It fills about two thirds of the cell width.',
    frames: [
      'plodding walk cycle: the front and rear near legs stepped forward, the middle near leg pushed back, the body level.',
      'walk cycle: legs passing under the body, the body swaying slightly higher.',
      'walk cycle: the middle near leg stepped forward, the front and rear near legs pushed back, the body level.',
      'walk cycle: legs passing under the body again, the body swaying slightly higher.',
      'attack wind-up: rearing up, the front of the body and the front pair of legs lifted high off the ground, the weight on the rear legs.',
      'attack slam: the front of the body crashed down and forward, the head thrust low to the right, the front legs stamped flat, the rear end lifted.',
      'hurt: flinching, the body rocked backward and tilted with the front legs off the ground, the head pulled in, the eyes shrunk to dots.',
      'hurt: sagging, the legs buckled so the belly nearly touches the ground, one rib snapped and bent outward, the eyes dim.',
    ],
  },
  {
    kind: 'mite',
    bodyHeight: 9,
    anchor: 'feet',
    moveFps: 14,
    design:
      'The enemy is the MITE, a tiny skittering four-legged robot seen from the side, drawn large with very simple bold shapes and few details: a small rounded wedge-shaped body no bigger than a helmet, four thin sharp jointed legs (the two near legs drawn clearly, the two far legs partly visible behind them), and one large round eye glowing bright blue-violet (close to #B05CFF, clearly bluer than the background colour) on the front of the body (the right side of the picture), ringed with dark steel. It has no head, no arms and no weapon. It fills about half of the cell width.',
    frames: [
      'skittering run cycle: the front near leg reaching forward, the rear near leg pushed back.',
      'run cycle: both near legs passing under the body, the body one step higher.',
      'run cycle: the rear near leg reaching forward, the front near leg pushed back.',
      'run cycle: both near legs passing under the body again, the body one step higher.',
      'attack wind-up: crouched low with the body pulled back and all four legs coiled tight.',
      'attack: leaping forward to the right just off the ground, the body stretched out, the front legs reaching ahead like claws, the rear legs trailing.',
      'hurt: flipped backward with the front of the body thrown up and the legs flailing.',
      'hurt: lying on its back, legs curled inward above the body, the eye dim.',
    ],
  },
];

function enemyJob(sheet: EnemySheet): ArtJob {
  const id = `enemy-${sheet.kind}`;
  return {
    id,
    prompt: `Animation sprite sheet for an original video game enemy: eight frames of one machine. ${STYLE_PIXEL} ${STYLE_REFERENCE_NOTE} ${sheet.design} ${CASTBORN_LOOK} ${WIDE_CANVAS} ${gridLayout(ENEMY_COLS, ENEMY_ROWS)} ${ENEMY_SHEET_LAYOUT} ${describeCells(sheet.frames)} ${SHEET_RULES} ${NO_EFFECTS} ${BACKDROP_MAGENTA}`,
    refs: [STYLE_REFERENCE],
    process: {
      type: 'sheet',
      set: id,
      cols: ENEMY_COLS,
      rows: ENEMY_ROWS,
      cells: ENEMY_CELLS,
      bodyHeight: sheet.bodyHeight,
      scaleReference: true,
      anchor: sheet.anchor,
      emissive: sheet.emissive,
      fps: { move: sheet.moveFps, attack: ATTACK_FPS, hurt: HURT_FPS },
      loop: { move: true, attack: false, hurt: false },
    },
  };
}

const SCRAP_PIECES = [
  { name: 'bolt', height: 6, look: 'a hex-headed bolt with a short threaded shaft.' },
  {
    name: 'gear',
    height: 8,
    look: 'a toothed gear with a round hole through its centre and one broken tooth.',
  },
  { name: 'plate', height: 9, look: 'a curved armour plate with rivets and one torn edge.' },
  { name: 'rod', height: 8, look: 'a steel rod bent into a shallow V shape.' },
  { name: 'spring', height: 7, look: 'a coiled spring, slightly stretched.' },
  {
    name: 'limb',
    height: 10,
    look: 'a broken robot forearm with a three-fingered claw hand and torn cables at the elbow.',
  },
  {
    name: 'lens',
    height: 7,
    look: 'a round eye lens in a thick steel ring, the glass cracked, dark and unlit.',
  },
  { name: 'shard', height: 9, look: 'a jagged triangular shard of hull plating.' },
];

const SCRAP_COLS = 4;
const SCRAP_ROWS = 2;

const SCRAP_JOB: ArtJob = {
  id: 'scrap',
  prompt: `Props sheet for an original video game: eight separate small pieces of wreckage from destroyed war machines. ${STYLE_PIXEL} ${STYLE_REFERENCE_NOTE} Every piece is dull gunmetal grey steel with rust-brown patches and dark navy outlines, drawn large, simple and chunky so it stays readable when shrunk to a few pixels, and fills about half of its cell. ${WIDE_CANVAS} ${gridLayout(SCRAP_COLS, SCRAP_ROWS)} ${describeCells(SCRAP_PIECES.map((piece) => piece.look))} ${PROPS_RULES} ${NO_EFFECTS} ${BACKDROP_MAGENTA}`,
  refs: [STYLE_REFERENCE],
  process: {
    type: 'props',
    set: 'scrap',
    cols: SCRAP_COLS,
    rows: SCRAP_ROWS,
    anchor: 'center',
    names: SCRAP_PIECES.map((piece) => piece.name),
    heights: SCRAP_PIECES.map((piece) => piece.height),
  },
};

export const ENEMIES_JOBS: ArtJob[] = [...ENEMY_SHEETS.map(enemyJob), SCRAP_JOB];
