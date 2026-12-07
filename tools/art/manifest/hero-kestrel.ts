import { HERO_PHYSICS } from '@shared/constants';
import type { ArtJob } from '../types';
import { BACKDROP_MAGENTA, gridLayout, SHEET_RULES, STYLE_PIXEL } from './style';

const SET = 'hero-kestrel';
const CONCEPT_ID = 'hero-kestrel-concept';
const BODY_HEIGHT = 46;
const COLS = 4;
const ROWS = 2;

const DESIGN =
  'KESTREL, a rogue combat android duelist: dark steel-blue armour plates with plasma-cyan energy lines, a white faceplate with a cyan visor band, two swept-back head fins like a falcon crest, a short tattered grey half-cape over the left shoulder, and a cyan energy blade with a short hilt held in the right hand';

const SHEET_INTRO = `Sprite animation sheet of 8 frames for an original video game hero, as one wide landscape image twice as wide as it is tall. ${STYLE_PIXEL} The character is the exact same character as in the reference image, with identical armour shapes, colours, proportions and helmet in every frame: ${DESIGN}. Use the reference image only for the character design and do not copy its layout or its slash effect. Full body side view. ${gridLayout(COLS, ROWS)}`;

const SHEET_OUTRO = `${SHEET_RULES} The character is drawn small inside its cell: standing upright it fills only about 60 percent of the cell height, with wide empty magenta space above the head and on both sides, so a raised blade, a long lunge or a lying pose stays completely inside its own cell. Every frame is centred in its own cell, and even the widest frame, weapon included, is no wider than three quarters of a cell. A clear band of empty magenta separates the top row from the bottom row and each column from the next, and nothing crosses those bands. Draw only the character and the weapon itself: no slash trails, no slash arcs, no motion lines, no speed lines, no afterimages, no muzzle flashes, no projectiles, no sparks, no dust and no glow halos. ${BACKDROP_MAGENTA}`;

const BLADE_OFF =
  'The energy blade is switched off: the right hand carries only the short hilt with no blade.';

const BLADE_ON =
  'The cyan energy blade is ignited: a straight blade about as long as the leg of the character, drawn as a solid bright cyan shape with a hard edge.';

export const HERO_KESTREL_JOBS: ArtJob[] = [
  {
    id: CONCEPT_ID,
    prompt: `Character concept sheet for an original video game hero. ${STYLE_PIXEL} Proportions about 4.5 heads tall, slim limbs, large boots and gauntlets. The character is ${DESIGN}. Show three views on one sheet: a side view in a neutral idle stance, a three-quarter front view, and a dynamic slashing action pose. ${BACKDROP_MAGENTA}`,
    process: { type: 'concept' },
  },
  {
    id: 'hero-kestrel-stand',
    prompt: `${SHEET_INTRO} The sheet shows standing poses. Top row, a slow breathing idle loop with only small changes between the four frames, ${BLADE_OFF} First cell, the neutral standing pose, upright and relaxed, feet slightly apart, both arms at the sides. Second cell, the same pose with the chest and shoulders risen slightly as it breathes in. Third cell, the top of the breath with the head lifted a little and the cape hem shifted. Fourth cell, breathing out with the knees very slightly bent. Bottom row. First cell, victory, standing tall and swinging the ignited cyan blade upward in the right hand. Second cell, victory, the ignited cyan blade held straight up overhead in the right hand with the left fist on the hip, the blade tip staying well below the top edge of its cell. Third cell, hurt, flinching from a hit with the torso and head jerked backward toward the left while still facing right, arms thrown forward, blade switched off. Fourth cell, hurt, staggering backward with the knees buckling and one foot off the ground, blade switched off. ${SHEET_OUTRO}`,
    refs: [CONCEPT_ID],
    process: {
      type: 'sheet',
      set: SET,
      cols: COLS,
      rows: ROWS,
      headroom: 0.065,
      cells: ['idle', 'idle', 'idle', 'idle', 'victory', 'victory', 'hurt', 'hurt'],
      bodyHeight: BODY_HEIGHT,
      scaleReference: true,
      fps: { idle: 6, victory: 4, hurt: 10 },
      loop: { idle: true, victory: false, hurt: false },
    },
  },
  {
    id: 'hero-kestrel-run',
    prompt: `${SHEET_INTRO} The sheet shows eight frames of one full sprint cycle in order, the torso leaning well forward, the arms pumping opposite to the legs and the cape streaming straight back. ${BLADE_OFF} Top row. First cell, the front foot striking the ground with the back leg stretched far behind. Second cell, the weight sinking onto the bent front leg. Third cell, the back leg swinging through under the body with its knee raised. Fourth cell, pushing off the toes with both feet off the ground and the body at its highest. Bottom row, the same four phases with the opposite leg leading. First cell, foot strike. Second cell, weight sinking. Third cell, the leg swinging through. Fourth cell, the airborne push-off. ${SHEET_OUTRO}`,
    refs: [CONCEPT_ID],
    process: {
      type: 'sheet',
      set: SET,
      cols: COLS,
      rows: ROWS,
      scaleAdjust: 0.92,
      cells: ['run', 'run', 'run', 'run', 'run', 'run', 'run', 'run'],
      bodyHeight: BODY_HEIGHT,
      fps: { run: 14 },
      loop: { run: true },
    },
  },
  {
    id: 'hero-kestrel-air',
    prompt: `${SHEET_INTRO} The sheet shows dashing and airborne poses. ${BLADE_OFF} Top row. First cell, dash, a low forward dash with the body almost horizontal, head and chest leading, the left arm reaching forward, both legs stretched straight back and the cape streaming behind. Second cell, dash, the same low horizontal dash with one knee tucked under the body and the cape rippling differently. Third cell, jump, just after take-off and rising, the body stretched upward, one knee raised, arms swept down and back. Fourth cell, jump, rising fast with both knees tucked a little and the cape pulled downward. Bottom row. First cell, fall, dropping with the body upright, arms lifted out, legs loose and reaching down, the cape blown upward. Second cell, fall, the same fall with the limbs shifted slightly and the cape fluttering higher. Third cell, wall slide, clinging to an unseen vertical wall that stands at the right edge of the cell, the character facing that wall with the forward hand and the sole of the forward boot pressed flat against it, knees bent, sliding down and looking down, and the wall itself is not drawn. Fourth cell, wall jump, springing up and to the right just after kicking off a wall behind it, the back leg fully extended down and to the left from the kick, the front knee raised and the body stretched on a diagonal, and no wall is drawn. ${SHEET_OUTRO}`,
    refs: [CONCEPT_ID],
    process: {
      type: 'sheet',
      set: SET,
      cols: COLS,
      rows: ROWS,
      scaleAdjust: 1.03,
      rightEdge: { wallSlide: HERO_PHYSICS.halfWidth },
      cells: ['dash', 'dash', 'jump', 'jump', 'fall', 'fall', 'wallSlide', 'wallJump'],
      bodyHeight: BODY_HEIGHT,
      fps: { dash: 12, jump: 10, fall: 10, wallSlide: 8, wallJump: 12 },
      loop: { dash: true, jump: false, fall: true, wallSlide: true, wallJump: false },
    },
  },
  {
    id: 'hero-kestrel-combo',
    prompt: `${SHEET_INTRO} The sheet shows a three-hit ground sword combo, both feet on the ground in every frame, with the character drawn a little smaller than usual, about half of the cell height, because these poses are wide. ${BLADE_ON} Top row. First cell, first hit wind-up, the front foot stepping forward, the torso twisted back and the blade drawn back behind the hip. Second cell, first hit full extension, a flat horizontal cut with the right arm straight out in front and the blade pointing forward at chest height. Third cell, second hit wind-up, the blade raised back over the right shoulder with the body coiled. Fourth cell, second hit mid-swing, the blade coming down diagonally in front of the body. Bottom row. First cell, second hit full extension, the blade low in front at the end of the downward diagonal cut with the front knee bent deep. Second cell, third hit wind-up, a deep crouch with both hands on the hilt and the blade held far back behind the body, coiled like a spring. Third cell, third hit mid-swing, lunging forward with the blade sweeping up and over the head. Fourth cell, third hit full extension, the biggest pose of the sheet, a deep forward lunge with the blade thrust straight ahead and the cape flaring back, in a compact stance with the back foot kept close, so the whole frame from the back heel to the blade tip is no wider than three quarters of the cell and sits in the middle of it. ${SHEET_OUTRO}`,
    refs: [CONCEPT_ID],
    process: {
      type: 'sheet',
      set: SET,
      cols: COLS,
      rows: ROWS,
      scaleAdjust: 1.11,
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
      bodyHeight: BODY_HEIGHT,
      fps: { attack1: 18, attack2: 20, attack3: 20 },
      loop: { attack1: false, attack2: false, attack3: false },
    },
  },
  {
    id: 'hero-kestrel-specials',
    prompt: `${SHEET_INTRO} The sheet shows special attacks. Top row. ${BLADE_ON} First cell, air slash wind-up, airborne with the knees tucked and the blade raised back over the head. Second cell, air slash full extension, airborne with the blade swung down in front and pointing diagonally down and forward, legs trailing. Third cell, dash slash wind-up, a low sprinting lunge with the body leaning far forward and the blade held back along the hip. Fourth cell, dash slash full extension, the same low lunge with the right arm straight out and the blade swept fully forward, level with the ground. Bottom row. ${BLADE_OFF} First cell, charge, a braced stance with the feet wide and the knees bent, the left forearm gauntlet pulled back to the waist with its cyan panel lit bright. Second cell, charge, the same braced stance sunk a little lower with the gauntlet panel and the energy lines at their brightest. Third cell, shoot, the left arm thrust straight forward at shoulder height with the palm open toward the right, the body leaning into the shot and the back leg braced. Fourth cell, shoot, the recoil, the firing arm kicked up slightly with the elbow bent and the torso rocked back. ${SHEET_OUTRO}`,
    refs: [CONCEPT_ID],
    process: {
      type: 'sheet',
      set: SET,
      cols: COLS,
      rows: ROWS,
      scaleAdjust: 0.93,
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
      bodyHeight: BODY_HEIGHT,
      fps: { airSlash: 18, dashSlash: 18, charge: 10, shoot: 18 },
      loop: { airSlash: false, dashSlash: false, charge: true, shoot: false },
    },
  },
  {
    id: 'hero-kestrel-skills',
    prompt: `${SHEET_INTRO} The sheet shows two skills and the defeat. ${BLADE_ON} Top row. First cell, a low dash-cut starting, a very low crouch with the blade held back at the hip, ready to burst forward. Second cell, the dash-cut in motion, the body stretched low and almost horizontal with the blade held out level, edge leading. Third cell, the dash-cut finished, a deep low lunge with the blade arm fully extended forward past the body, head down. Fourth cell, a rising cut, leaping straight up with the blade sweeping overhead, the right arm fully extended upward and the legs trailing below. Bottom row. First cell, the top of the leap, airborne with the knees tucked and the blade reversed, gripped in both hands above the head and pointing down. Second cell, a plunging stab, diving straight down with the blade pointing at the ground beneath the body, both hands on the hilt, legs up and the cape trailing upward. Third cell, defeated, collapsing onto one knee with one hand on the ground and the head bowed, blade switched off, visor dim. Fourth cell, defeated, lying flat on the ground shut down with the head toward the right, blade switched off, visor and energy lines dark. ${SHEET_OUTRO}`,
    refs: [CONCEPT_ID],
    process: {
      type: 'sheet',
      set: SET,
      cols: COLS,
      rows: ROWS,
      cells: ['skill1', 'skill1', 'skill1', 'skill2', 'skill2', 'skill2', 'down', 'down'],
      bodyHeight: BODY_HEIGHT,
      fps: { skill1: 18, skill2: 18, down: 6 },
      loop: { skill1: false, skill2: false, down: false },
    },
  },
  {
    id: 'hero-kestrel-portrait',
    prompt: `Character portrait for an original video game hero, as one square image. ${STYLE_PIXEL} The exact same character as in the reference image: ${DESIGN}. A head and shoulders bust in three-quarter view, turned toward the right, centred and filling most of the image, with no weapon and no hands in view. Plain flat dark steel-blue background with nothing else on it: no text, no border, no frame, no watermark.`,
    refs: [CONCEPT_ID],
    process: { type: 'portrait', hero: 'kestrel', size: 48, paletteSize: 24 },
  },
];
