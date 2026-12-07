import { HERO_PHYSICS } from '@shared/constants';
import type { ArtJob } from '../types';
import { BACKDROP_MAGENTA, gridLayout, SHEET_RULES, STYLE_PIXEL } from './style';

const CONCEPT_ID = 'hero-oryx-concept';
const STYLE_REFERENCE_ID = 'hero-kestrel-concept';

const SHEET_BASE = {
  type: 'sheet',
  set: 'hero-oryx',
  cols: 4,
  rows: 2,
  bodyHeight: 50,
} as const;

const DESIGN =
  'tall and long-legged, sand-gold and bone-white armour plates over dark brown joints, a bone-white faceplate with one narrow glowing amber eye slit, two long back-swept horns on the helmet like an antelope, a waist sash of torn faded rust-red banner cloth hanging from the hip, and the Sun Pike held in the right hand, a long straight spear with a dark shaft, gold fittings and a bright glowing amber leaf-shaped tip';

const FIT_RULES =
  'Leave a lot of empty magenta around every figure: the standing body is at most 40 percent of the cell height and the pike is at most 60 percent of the cell width, so that the whole pike from butt to tip fits inside its own cell in every frame. The pike is exactly as long as in the reference, keeps that length in every frame and never crosses into another cell or touches the image edge.';

const NO_EFFECTS =
  'Draw only the character and the pike: no motion trails, no slash arcs, no speed lines, no muzzle flashes, no energy balls, no sparks, no dust, no glow halos.';

function sheetPrompt(subject: string, poses: string[]): string {
  const cells = poses.map((pose, index) => `Cell ${index + 1}: ${pose}.`).join(' ');
  return `Sprite animation sheet for an original video game hero: ${subject}. The attached reference image is the approved concept of this character. Draw the exact same character in every frame, in side view: ORYX, a rogue combat android lancer, ${DESIGN}. Keep the armour shapes, the colours, the horn length, the pike design and the pike length identical to the reference. ${STYLE_PIXEL} One wide landscape image holding 8 separate frames. ${gridLayout(SHEET_BASE.cols, SHEET_BASE.rows)} ${cells} ${SHEET_RULES} ${FIT_RULES} ${NO_EFFECTS} ${BACKDROP_MAGENTA}`;
}

export const HERO_ORYX_JOBS: ArtJob[] = [
  {
    id: CONCEPT_ID,
    prompt: `Character concept sheet for an original video game hero. ${STYLE_PIXEL} The attached reference image shows a different hero from the same game and is a style guide only: match its art style, pixel size, outline weight, shading and level of detail, and keep the same kind of build with slim limbs, large boots and gauntlets. Design a completely different character and copy none of its colours, helmet shape, cape or weapon. Proportions about 5 heads tall with long legs. The character is ORYX, a rogue combat android lancer: ${DESIGN}. The pike is about one and a half times the body height, much longer than the character is tall: stood upright with its butt on the ground, its tip rises half a body height above the horn tips. Show three views on one sheet, all at the same scale and drawn small enough that the full pike fits inside the image: a side view facing right in a neutral idle stance with the pike stood upright, a three-quarter front view, and a dynamic lunging spear thrust action pose facing right. The whole pike is visible in every view. No motion trails, no slash arcs, no glow halos. ${BACKDROP_MAGENTA}`,
    refs: [STYLE_REFERENCE_ID],
    process: { type: 'concept' },
  },
  {
    id: 'hero-oryx-stand',
    prompt: sheetPrompt('a breathing idle loop, a victory pose and a hurt reaction', [
      'the neutral standing pose, upright and relaxed with the feet a little apart, the pike held level at hip height in the right hand and pointing forward to the right, parallel to the ground, so that nothing rises above the horn tips or drops below the boot soles',
      'the same standing pose one breath in, chest and shoulders raised by one pixel row, the pike still level at the hip',
      'the same standing pose at the top of the breath, shoulders at their highest, the sash swaying slightly back',
      'the same standing pose breathing out, shoulders settling back down, the sash swaying forward',
      'a victory flourish, the pike swung up into a diagonal across the body with the tip up and forward, head lifted',
      'the victory pose, standing tall with the pike resting on the right shoulder and sloping up behind the head, the free left fist raised high',
      'a hit recoil, head and chest knocked backwards, the left arm flung out, the front foot lifted, the pike swinging loose in the right hand',
      'a stagger, bent forward at the waist with the knees buckling, the pike lowered with its tip near the ground',
    ]),
    refs: [CONCEPT_ID],
    process: {
      ...SHEET_BASE,
      headroom: 0.1,
      emissive: { hues: [[18, 65]] },
      cells: ['idle', 'idle', 'idle', 'idle', 'victory', 'victory', 'hurt', 'hurt'],
      scaleReference: true,
      fps: { idle: 6, victory: 4, hurt: 10 },
      loop: { idle: true, victory: false, hurt: false },
    },
  },
  {
    id: 'hero-oryx-run',
    prompt: sheetPrompt(
      'an eight-frame forward-leaning run cycle. In every frame the torso leans forward, the pike is carried level at the hip in the right hand with the tip pointing forward, and the sash streams out behind',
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
      scaleAdjust: 1.04,
      cells: ['run', 'run', 'run', 'run', 'run', 'run', 'run', 'run'],
      fps: { run: 14 },
      loop: { run: true },
    },
  },
  {
    id: 'hero-oryx-air',
    prompt: sheetPrompt('a ground dash, a jump, a fall, a wall slide and a wall jump', [
      'a low forward dash, the body almost horizontal just above the ground, head first, legs trailing straight behind, the pike held along the body under the right arm with the tip pointing forward',
      'the same low dash stretched further, the left arm reaching forward, legs fully extended behind, the sash streaming straight back',
      'a rising jump just after take-off, knees tucked up, the pike held diagonally across the body',
      'a rising jump near the top, the body stretched upward with one knee raised and the legs long, the sash trailing downward',
      'the start of a fall, arms lifted, legs loose and bending, the sash blown upward',
      'a fast fall, legs reaching down for the landing, torso upright, the sash blown straight up',
      "a wall slide, clinging to an invisible vertical wall that stands at the right edge of the cell on the character's right side, the body facing the wall with the left hand and both boot toes pressed flat against it, knees bent, sliding down, the pike held behind the body in the right hand and sloping down and back, and the wall itself is not drawn",
      'a wall jump, kicking off the same invisible wall on the right, the right leg just pushed straight against it, the body springing up and away from the wall while still facing right, the pike held behind the body, and the wall itself is not drawn',
    ]),
    refs: [CONCEPT_ID],
    process: {
      ...SHEET_BASE,
      scaleAdjust: 1.02,
      rightEdge: { wallSlide: HERO_PHYSICS.halfWidth },
      cells: ['dash', 'dash', 'jump', 'jump', 'fall', 'fall', 'wallSlide', 'wallJump'],
      fps: { dash: 12, jump: 8, fall: 8, wallSlide: 6, wallJump: 12 },
      loop: { dash: true, jump: false, fall: true, wallSlide: true, wallJump: false },
    },
  },
  {
    id: 'hero-oryx-combo',
    prompt: sheetPrompt(
      'a three-hit ground spear combo, a straight thrust, a low sweep and a big rising launcher swing, each hit a wind-up followed by a full extension, the third hit the biggest',
      [
        'the first hit wind-up, weight on the back leg, the pike pulled back at the hip in both hands with the tip pointing forward',
        'the first hit at full extension, a fast straight thrust at chest height, the front leg stepping in, both arms driving the pike straight forward, the pike perfectly horizontal',
        'the second hit wind-up, the torso twisted back, the pike lifted high behind the right shoulder with the tip up and back',
        'the second hit mid-swing, the pike sweeping over and forward, the shaft diagonal with the tip high in front',
        'the second hit at full extension, the downward sweep finished, arms stretched forward, the pike sloping down with its tip low in front, the body leaning in',
        'the third hit wind-up, a deep coiled crouch with the head down, the pike held low in both hands with its tip dipped to the ground in front, the biggest wind-up on the sheet',
        'the third hit mid-swing, the legs driving the body upward, both arms heaving the pike up through a rising diagonal in front, the tip at head height',
        'the third hit at full extension, a huge rising launcher swing finished, the body stretched tall on the toes, both arms raised, the pike pointing steeply up and forward with its tip high above the head, the sash thrown upward',
      ],
    ),
    refs: [CONCEPT_ID],
    process: {
      ...SHEET_BASE,
      scaleAdjust: 1.15,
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
    id: 'hero-oryx-specials',
    prompt: sheetPrompt('an air attack, a dash attack, a charging stance and a firing pose', [
      'the air attack wind-up, airborne with the knees tucked, the pike raised overhead in both hands with the tip pointing up and back',
      'the air attack at full extension, airborne, the pike swung down in front with the shaft sloping down and forward, legs trailing behind',
      'the dash attack wind-up, a low sprinting crouch leaning far forward, both hands holding the pike level at the hip, the butt behind the body and the amber tip in front pointing right',
      'the dash attack at full extension, a low crouched skid with both knees bent and the feet close together under the body, the pike thrust straight forward and horizontal with the amber tip leading on the right, and because this is the widest pose on the sheet it is drawn compact enough to leave wide empty magenta on both sides of its cell',
      'charging a shot, a braced wide stance with the knees bent, the left forearm pulled in to the chest with the fist clenched, the pike held behind the body in the right hand and sloping up and back',
      'charging a shot one beat later, the same braced stance sunk slightly lower with the shoulders hunched and the head dipped, the forearm drawn exactly as in the previous frame',
      'firing, the left arm thrust straight forward at chest height with the open palm emitter facing right, legs braced, the pike held back in the right hand',
      'the firing recoil, the left arm still straight forward, the torso and shoulders rocked back slightly, the back foot sliding',
    ]),
    refs: [CONCEPT_ID],
    process: {
      ...SHEET_BASE,
      scaleAdjust: 1.04,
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
    id: 'hero-oryx-skills',
    prompt: sheetPrompt(
      'two skills and a defeat. The first skill is a full-body charge with the pike levelled, the second is a pole vault followed by an overhead slam',
      [
        'the charge wind-up, crouched low on the back foot like a sprinter, the pike couched under the right arm and levelled, the butt behind the body and the amber tip in front pointing right',
        'the charge, a full-body sprint leaning far forward with both hands on the levelled pike, the amber tip leading on the right',
        'the charge at full extension, the body leaning far over the bent front knee with both arms straight, the back foot kept close behind the body, the pike perfectly horizontal with the amber tip leading on the right, and because this is the widest pose on the sheet it is drawn compact enough to leave wide empty magenta on both sides of its cell',
        'the pole vault, the butt of the pike planted on the ground in front, the shaft sloping steeply with the amber tip at the top, the body swinging up off the ground with both hands gripping the upper shaft and the legs kicking upward',
        'the top of the vault, airborne with the body arched back, the pike lifted overhead in both hands with the amber tip pointing up and back, ready to slam',
        'the slam, landed in a deep crouch, the pike smashed down in front with both hands, the amber tip striking the ground ahead on the right',
        'collapsing, dropped to one knee with the head bowed and one hand on the ground, the pike slipping from the other hand',
        'shut down, lying flat on the ground face down with the head to the right, limbs limp, the eye slit dark, the pike lying on the ground beside the body',
      ],
    ),
    refs: [CONCEPT_ID],
    process: {
      ...SHEET_BASE,
      scaleAdjust: 1.25,
      cellAdjust: [1, 1, 1, 1.18, 1.18, 1, 1, 1],
      cells: ['skill1', 'skill1', 'skill1', 'skill2', 'skill2', 'skill2', 'down', 'down'],
      fps: { skill1: 12, skill2: 8, down: 4 },
      loop: { skill1: false, skill2: false, down: false },
    },
  },
  {
    id: 'hero-oryx-portrait',
    prompt: `Character portrait for an original video game hero. The attached reference image is the approved concept of this character: draw the exact same character, ORYX, a rogue combat android lancer. ${STYLE_PIXEL} A head and shoulders bust in three-quarter view, turned towards the right, filling most of a square image: the helmet with its two long back-swept horns fully inside the picture, the bone-white faceplate with one narrow glowing amber eye slit, sand-gold shoulder plates and a dark brown neck joint. No weapon and no hands. Plain flat solid dark steel-blue (#1B2838) background with nothing else on it: no border, no frame, no text, no numbers, no watermark.`,
    refs: [CONCEPT_ID],
    process: { type: 'portrait', hero: 'oryx', size: 48, paletteSize: 24 },
  },
];
