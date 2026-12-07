import { HERO_PHYSICS } from '@shared/constants';
import type { ArtJob } from '../types';
import { BACKDROP_MAGENTA, gridLayout, SHEET_RULES, STYLE_PIXEL } from './style';

const CONCEPT_ID = 'hero-nettle-concept';
const STYLE_REFERENCE_ID = 'hero-kestrel-concept';

const SHEET_BASE = {
  type: 'sheet',
  set: 'hero-nettle',
  cols: 4,
  rows: 2,
  bodyHeight: 43,
} as const;

const DESIGN =
  'lithe and compact with a low stance, dark olive and black armour plates with toxic green energy lines, a pointed hood-like cowl helmet with a single round glowing green eye lens in a black face, two long cable tails hanging from the back of the hood down to the waist, and the Thorn Lashes, one segmented chain whip held in each hand, each whip about three quarters of the body height long, made of dark metal segments and ending in a glowing toxic green barbed tip';

const FIT_RULES =
  'Draw the figure small inside each cell, the standing body about 40 percent of the cell height, so that both whips from handle to barbed tip fit inside their own cell in every frame with empty magenta margin around them. The whips keep the same length in every frame and never cross into another cell or touch the image edge.';

const NO_EFFECTS =
  'Draw only the character and the two whips: no motion trails, no slash arcs, no speed lines, no muzzle flashes, no energy balls, no sparks, no dust, no glow halos.';

function sheetPrompt(subject: string, poses: string[]): string {
  const cells = poses.map((pose, index) => `Cell ${index + 1}: ${pose}.`).join(' ');
  return `Sprite animation sheet for an original video game hero: ${subject}. The attached reference image is the approved concept of this character. Draw the exact same character in every frame, in side view: NETTLE, a rogue combat android controller, ${DESIGN}. Keep the armour shapes, the colours, the hood, the cable tails and the whip design identical to the reference. ${STYLE_PIXEL} One wide landscape image holding 8 separate frames. ${gridLayout(SHEET_BASE.cols, SHEET_BASE.rows)} ${cells} ${SHEET_RULES} ${FIT_RULES} ${NO_EFFECTS} ${BACKDROP_MAGENTA}`;
}

export const HERO_NETTLE_JOBS: ArtJob[] = [
  {
    id: CONCEPT_ID,
    prompt: `Character concept sheet for an original video game hero. ${STYLE_PIXEL} The attached reference image shows a different hero from the same game and is a style guide only: match its art style, pixel size, outline weight, shading and level of detail, and keep the same kind of build with slim limbs, large boots and gauntlets. Design a completely different character and copy none of its colours, helmet shape, cape or weapon. Proportions about 4 heads tall, shorter than the reference hero. The character is NETTLE, a rogue combat android controller: ${DESIGN}. Show three views on one sheet, all at the same scale: a side view facing right in a neutral idle stance with the whips hanging in loose coils, a three-quarter front view, and a dynamic action pose facing right that lashes one whip forward. Both whips are fully visible in every view. No motion trails, no slash arcs, no glow halos. ${BACKDROP_MAGENTA}`,
    refs: [STYLE_REFERENCE_ID],
    process: { type: 'concept' },
  },
  {
    id: 'hero-nettle-stand',
    prompt: sheetPrompt('a breathing idle loop, a victory pose and a hurt reaction', [
      'the neutral standing pose, a relaxed low stance with the knees slightly bent and the arms at the sides, each whip hanging from its hand in a short loose coil that ends above the ground, the cable tails hanging down the back, so that nothing rises above the hood tip or drops below the boot soles',
      'the same standing pose one breath in, shoulders raised by one pixel row, the coiled whips swaying slightly',
      'the same standing pose at the top of the breath, shoulders at their highest, the cable tails swaying back',
      'the same standing pose breathing out, shoulders settling back down, the whips and cable tails swaying forward',
      'a victory flourish, one arm swung up with its whip curling in a loose ring above the head, the other whip coiled at the hip',
      'the victory pose, standing straight with one fist raised high holding its coiled whip, the other hand on the hip, head tilted up',
      'a hit recoil, head and chest knocked backwards, arms flung out, the front foot lifted, the whips and cable tails thrown forward',
      'a stagger, doubled over at the waist with the knees buckling, arms hanging, the whips slack on the ground',
    ]),
    refs: [CONCEPT_ID],
    process: {
      ...SHEET_BASE,
      cells: ['idle', 'idle', 'idle', 'idle', 'victory', 'victory', 'hurt', 'hurt'],
      scaleReference: true,
      fps: { idle: 6, victory: 4, hurt: 10 },
      loop: { idle: true, victory: false, hurt: false },
    },
  },
  {
    id: 'hero-nettle-run',
    prompt: sheetPrompt(
      'an eight-frame forward-leaning run cycle. In every frame the body is low with the torso leaning far forward, both arms are swept back holding the whips in short coils, and the cable tails stream out behind',
      [
        'the right leg reaching forward at heel contact, the left leg stretched back',
        'the weight dropping onto the bent right leg, the body at its lowest, the left leg folding up behind',
        'the passing pose, standing on the right leg with the left knee driving forward and up',
        'the push-off, both feet off the ground at full stride, the left leg forward and the right leg kicked back, the body at its highest',
        'the left leg reaching forward at heel contact, the right leg stretched back',
        'the weight dropping onto the bent left leg, the body at its lowest, the right leg folding up behind',
        'the passing pose, standing on the left leg with the right knee driving forward and up',
        'the push-off, both feet off the ground at full stride, the right leg forward and the left leg kicked back, the body at its highest',
      ],
    ),
    refs: [CONCEPT_ID],
    process: {
      ...SHEET_BASE,
      cells: ['run', 'run', 'run', 'run', 'run', 'run', 'run', 'run'],
      fps: { run: 14 },
      loop: { run: true },
    },
  },
  {
    id: 'hero-nettle-air',
    prompt: sheetPrompt('a ground dash, a jump, a fall, a wall slide and a wall jump', [
      'a low forward dash, the body almost horizontal just above the ground, head first, arms swept back along the body with the whips coiled short, legs trailing straight behind',
      'the same low dash stretched further, legs fully extended behind, the cable tails streaming straight back',
      'a rising jump just after take-off, knees tucked up tight, arms down, the whips coiled short',
      'a rising jump near the top, the body stretched upward with one knee raised, the cable tails trailing downward',
      'the start of a fall, arms lifted, legs loose and bending, the cable tails blown upward',
      'a fast fall, legs reaching down for the landing, arms out, the cable tails and whip ends blown straight up',
      "a wall slide, clinging to an invisible vertical wall that stands at the right edge of the cell on the character's right side, the body facing the wall with one hand and both boot toes pressed flat against it, knees bent, sliding down, the whips hanging coiled from the other hand, and the wall itself is not drawn",
      'a wall jump, kicking off the same invisible wall on the right, one leg just pushed straight against it, the body springing up and away from the wall while still facing right, and the wall itself is not drawn',
    ]),
    refs: [CONCEPT_ID],
    process: {
      ...SHEET_BASE,
      scaleAdjust: 1.12,
      rightEdge: { wallSlide: HERO_PHYSICS.halfWidth },
      cells: ['dash', 'dash', 'jump', 'jump', 'fall', 'fall', 'wallSlide', 'wallJump'],
      fps: { dash: 12, jump: 8, fall: 8, wallSlide: 6, wallJump: 12 },
      loop: { dash: true, jump: false, fall: true, wallSlide: true, wallJump: false },
    },
  },
  {
    id: 'hero-nettle-combo',
    prompt: sheetPrompt(
      'a three-hit ground whip combo, each hit a wind-up followed by a full extension, the third hit the biggest',
      [
        'the first hit wind-up, the right arm drawn back behind the shoulder with its whip trailing behind in a curve, the left arm guarding in front',
        'the first hit at full extension, the right arm snapped straight forward, its whip stretched out straight and horizontal at chest height to its full length, the front foot stepping in',
        'the second hit wind-up, the left arm pulled back low past the hip with its whip trailing behind near the ground, the torso twisted',
        'the second hit mid-swing, the left arm swinging forward and up, its whip in a rising curve in front of the body',
        'the second hit at full extension, the left arm stretched forward and up, its whip stretched out straight on a rising diagonal, the right arm thrown back for balance',
        'the third hit wind-up, both arms raised high and back over the head, both whips trailing behind in curves, the back arched and up on the toes, the biggest wind-up on the sheet',
        'the third hit at full extension, a deep lunge with both arms slammed forward and down, both whips stretched out straight in front to their full length, side by side',
        'the third hit follow-through, crouched low over the front knee with the arms down, both whips lying stretched along the ground in front with the barbed tips furthest forward',
      ],
    ),
    refs: [CONCEPT_ID],
    process: {
      ...SHEET_BASE,
      scaleAdjust: 1.19,
      cells: [
        'attack1',
        'attack1',
        'attack2',
        'attack2',
        'attack2',
        'attack3',
        'attack3',
        'attack3',
      ],
      fps: { attack1: 20, attack2: 20, attack3: 18 },
      loop: { attack1: false, attack2: false, attack3: false },
    },
  },
  {
    id: 'hero-nettle-specials',
    prompt: sheetPrompt('an air attack, a dash attack, a charging stance and a firing pose', [
      'the air attack wind-up, airborne with the knees tucked, the right arm raised high and back with its whip trailing up and behind',
      'the air attack at full extension, airborne, the right arm swung down and forward, its whip stretched out on a downward diagonal in front, legs trailing behind',
      'the dash attack wind-up, a low sprinting crouch leaning far forward, both arms cocked back with the whips trailing short behind',
      'the dash attack at full extension, a low skimming slide close to the ground, the front arm thrust forward with its whip stretched out straight and horizontal just above the ground, the other arm tucked in with its whip coiled short at the hip, the back leg stretched out behind, the whole pose centred in its cell with wide empty magenta on both sides',
      'charging a shot, a braced wide stance with the knees bent, the left forearm pulled in to the chest with its whip wound in a tight coil around the gauntlet, the right hand holding its coiled whip at the hip',
      'charging a shot one beat later, the same braced stance sunk slightly lower with the shoulders hunched and the head dipped, the gauntlet drawn exactly as in the previous frame',
      'firing, the left arm thrust straight forward at chest height, fist first with the gauntlet emitter facing right, its whip still wound tight around the forearm, legs braced',
      'the firing recoil, the left arm still straight forward, the torso rocked back slightly, the back foot sliding, the cable tails swinging forward',
    ]),
    refs: [CONCEPT_ID],
    process: {
      ...SHEET_BASE,
      scaleAdjust: 1.17,
      cells: [
        'airSlash',
        'airSlash',
        'dashSlash',
        'dashSlash',
        'charge',
        'charge',
        'shoot',
        'shoot',
      ],
      fps: { airSlash: 20, dashSlash: 20, charge: 8, shoot: 18 },
      loop: { airSlash: false, dashSlash: false, charge: true, shoot: false },
    },
  },
  {
    id: 'hero-nettle-skills',
    prompt: sheetPrompt(
      'two skills and a defeat. The first skill is a long forward whip cast followed by a hard pull back, the second is a spin with both whips out',
      [
        'the cast wind-up, leaning back with the right arm stretched far behind and its whip trailing behind in a curve, the left arm pointing forward',
        'the cast, lunging forward with the right arm fully extended, its whip stretched out straight and horizontal to its full length, the other whip coiled short at the hip, the whole pose centred in its cell with wide empty magenta on both sides',
        'the pull, leaning hard backwards with the heels dug in, both hands hauling the same whip, which is stretched taut and straight in front, the whole pose centred in its cell with wide empty magenta on both sides',
        'the spin, first step, facing right in a low wide stance with both arms flung out, one whip curling forward and the other curling behind in broad arcs close to the body',
        'the spin, second step, the torso turned towards the viewer, arms wide, both whips curving round the body in a flat ring at waist height, the cable tails flying outward',
        'the spin, third step, the torso turned away to show the back, the head looking right over the shoulder, arms wide, both whips curving round the body the other way',
        'collapsing, dropped to one knee with the head bowed and one hand on the ground, the whips slack on the ground',
        'shut down, lying flat on the ground face down with the head to the right, limbs limp, the eye lens dark, the whips and cable tails lying limp beside the body',
      ],
    ),
    refs: [CONCEPT_ID],
    process: {
      ...SHEET_BASE,
      scaleAdjust: 1.37,
      cells: ['skill1', 'skill1', 'skill1', 'skill2', 'skill2', 'skill2', 'down', 'down'],
      fps: { skill1: 12, skill2: 14, down: 4 },
      loop: { skill1: false, skill2: true, down: false },
    },
  },
  {
    id: 'hero-nettle-portrait',
    prompt: `Character portrait for an original video game hero. The attached reference image is the approved concept of this character: draw the exact same character, NETTLE, a rogue combat android controller. ${STYLE_PIXEL} A head and shoulders bust in three-quarter view, turned towards the right, filling most of a square image: the pointed hood-like cowl helmet with its tip fully inside the picture, the single round glowing green eye lens in a black face, the two cable tails falling behind the shoulders, dark olive and black shoulder plates with toxic green energy lines. No weapon and no hands. Plain flat solid dark steel-blue (#1B2838) background with nothing else on it: no border, no frame, no text, no numbers, no watermark.`,
    refs: [CONCEPT_ID],
    process: { type: 'portrait', hero: 'nettle', size: 48, paletteSize: 24 },
  },
];
