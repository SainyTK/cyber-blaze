import { HERO_PHYSICS } from '@shared/constants';
import type { ArtJob } from '../types';
import { BACKDROP_MAGENTA, gridLayout, SHEET_RULES, STYLE_PIXEL } from './style';

const SET = 'hero-cinder';
const CONCEPT_ID = 'hero-cinder-concept';
const BODY_HEIGHT = 44;
const COLS = 4;
const ROWS = 2;

const DESIGN =
  'CINDER, a rogue combat android gunner: stocky and broad, crimson and charcoal armour plates with gold trim, a heavy rotary repeater cannon with a ring of barrels built over the right forearm in place of the right hand, an ordinary armoured left hand, two tall exhaust stacks rising from the back, a wide flat visor glowing orange, and one short antenna on the left side of the helmet, with no scarf, no cape, no shield and no hair';

const SHEET_INTRO = `Sprite animation sheet of 8 frames for an original video game hero, as one wide landscape image twice as wide as it is tall. ${STYLE_PIXEL} The character is the exact same character as in the reference image, with identical armour shapes, colours, proportions and helmet in every frame: ${DESIGN}. The character has exactly two arms in every frame: the right arm always ends in the one cannon and the left arm always ends in an ordinary armoured fist. Use the reference image only for the character design and do not copy its layout. Full body side view. ${gridLayout(COLS, ROWS)}`;

const SHEET_OUTRO = `${SHEET_RULES} The character is drawn small inside its cell: standing upright it fills only about 60 percent of the cell height, with wide empty magenta space above the head and on both sides, so a raised cannon, a long lunge or a lying pose stays completely inside its own cell. Every frame is centred in its own cell, and even the widest frame, weapon included, is no wider than three quarters of a cell. A clear band of empty magenta separates the top row from the bottom row and each column from the next, and nothing crosses those bands. Draw only the character and the cannon itself: no swing trails, no motion lines, no speed lines, no afterimages, no muzzle flashes, no bullets, no shell casings, no exhaust smoke, no flames, no sparks, no dust and no glow halos. ${BACKDROP_MAGENTA}`;

export const HERO_CINDER_JOBS: ArtJob[] = [
  {
    id: CONCEPT_ID,
    prompt: `Character concept sheet for an original video game hero. ${STYLE_PIXEL} Proportions about 4 heads tall, thick limbs, heavy shoulders, large boots. The character is ${DESIGN}. Show three views on one sheet: a side view facing right in a neutral idle stance, a three-quarter front view, and a dynamic action pose bracing and aiming the cannon toward the right, with no muzzle flash and no smoke. ${BACKDROP_MAGENTA}`,
    process: { type: 'concept' },
  },
  {
    id: 'hero-cinder-stand',
    prompt: `${SHEET_INTRO} The sheet shows standing poses. Top row, a slow breathing idle loop with only small changes between the four frames. First cell, the neutral standing pose, a solid upright stance with the feet apart, the cannon arm hanging at the side with the barrels pointing down and forward, the left fist clenched. Second cell, the same pose with the chest and shoulders risen slightly as it breathes in. Third cell, the top of the breath with the head lifted a little and the cannon arm raised a touch. Fourth cell, breathing out with the knees very slightly bent. Bottom row. First cell, victory, standing tall and punching the bare left fist high into the air while the cannon arm still hangs down at the side exactly as in the idle pose. Second cell, victory, the cannon arm lifted so the cannon points straight up at the sky, with the bare left fist planted on the hip. Third cell, hurt, flinching from a hit with the torso and head jerked backward toward the left while still facing right, the arms thrown forward. Fourth cell, hurt, staggering backward with the knees buckling and one foot off the ground. ${SHEET_OUTRO}`,
    refs: [CONCEPT_ID],
    process: {
      type: 'sheet',
      set: SET,
      cols: COLS,
      rows: ROWS,
      headroom: 0.085,
      emissive: { intenseMinSaturation: 0.93, intenseFullSaturation: 0.97, maxShare: 0.02 },
      cells: ['idle', 'idle', 'idle', 'idle', 'victory', 'victory', 'hurt', 'hurt'],
      bodyHeight: BODY_HEIGHT,
      scaleReference: true,
      fps: { idle: 6, victory: 4, hurt: 10 },
      loop: { idle: true, victory: false, hurt: false },
    },
  },
  {
    id: 'hero-cinder-run',
    prompt: `${SHEET_INTRO} The sheet shows eight frames of one full heavy run cycle in order, the torso leaning well forward, the cannon arm held low at the side with the barrels pointing forward, the left arm pumping opposite to the legs. Top row. First cell, the front foot striking the ground with the back leg stretched far behind. Second cell, the weight sinking onto the bent front leg. Third cell, the back leg swinging through under the body with its knee raised. Fourth cell, pushing off the toes with both feet off the ground and the body at its highest. Bottom row, the same four phases with the opposite leg leading. First cell, foot strike. Second cell, weight sinking. Third cell, the leg swinging through. Fourth cell, the airborne push-off. ${SHEET_OUTRO}`,
    refs: [CONCEPT_ID],
    process: {
      type: 'sheet',
      set: SET,
      cols: COLS,
      rows: ROWS,
      scaleAdjust: 1.03,
      cells: ['run', 'run', 'run', 'run', 'run', 'run', 'run', 'run'],
      bodyHeight: BODY_HEIGHT,
      fps: { run: 14 },
      loop: { run: true },
    },
  },
  {
    id: 'hero-cinder-air',
    prompt: `${SHEET_INTRO} The sheet shows dashing and airborne poses. Top row. First cell, dash, a low forward dash with the body almost horizontal, the head and the left shoulder leading, the cannon arm tucked along the body, both legs stretched straight back. Second cell, dash, the same low horizontal dash with one knee tucked under the body. Third cell, jump, just after take-off and rising, the body stretched upward, one knee raised, the cannon arm swept down and back. Fourth cell, jump, rising fast with both knees tucked a little and the left arm raised. Bottom row. First cell, fall, dropping with the body upright, the arms lifted out, the legs loose and reaching down. Second cell, fall, the same fall with the limbs shifted slightly and the knees bending to land. Third cell, wall slide, clinging to an unseen vertical wall that stands at the right edge of the cell, the character facing that wall with the left hand and the sole of the forward boot pressed flat against it, the knees bent, the cannon arm held back, sliding down and looking down, and the wall itself is not drawn. Fourth cell, wall jump, springing up and to the right just after kicking off a wall behind it, the back leg fully extended down and to the left from the kick, the front knee raised and the body stretched on a diagonal, and no wall is drawn. ${SHEET_OUTRO}`,
    refs: [CONCEPT_ID],
    process: {
      type: 'sheet',
      set: SET,
      cols: COLS,
      rows: ROWS,
      scaleAdjust: 1.15,
      rightEdge: { wallSlide: HERO_PHYSICS.halfWidth },
      cells: ['dash', 'dash', 'jump', 'jump', 'fall', 'fall', 'wallSlide', 'wallJump'],
      bodyHeight: BODY_HEIGHT,
      fps: { dash: 12, jump: 10, fall: 10, wallSlide: 8, wallJump: 12 },
      loop: { dash: true, jump: false, fall: true, wallSlide: true, wallJump: false },
    },
  },
  {
    id: 'hero-cinder-combo',
    prompt: `${SHEET_INTRO} The sheet shows a three-hit ground melee combo that uses the cannon as a club and a kick. Top row. First cell, first hit wind-up, the front foot stepping forward, the torso twisted back and the cannon arm drawn back across the body. Second cell, first hit full extension, a flat backhand club swing with the cannon arm straight out in front at chest height. Third cell, second hit wind-up, the weight on the back foot with the front knee lifted high and chambered for a kick, the cannon arm pulled back for balance. Fourth cell, second hit mid-kick, the kicking leg snapping out, half extended. Bottom row. First cell, second hit full extension, a straight front kick with the leg level with the ground, the boot sole driving toward the right and the torso leaning back. Second cell, third hit wind-up, the cannon hoisted high overhead with the left hand gripping it and the body arched back. Third cell, third hit mid-swing, the cannon coming down in front of the head as the body bends forward. Fourth cell, third hit full extension, the biggest pose of the sheet, the cannon smashed down onto the ground in front with both knees bent deep and the whole body hunched over it. ${SHEET_OUTRO}`,
    refs: [CONCEPT_ID],
    process: {
      type: 'sheet',
      set: SET,
      cols: COLS,
      rows: ROWS,
      scaleAdjust: 1.19,
      cellAdjust: [0.91, 0.96, 1, 1, 1, 1, 1, 1],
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
    id: 'hero-cinder-specials',
    prompt: `${SHEET_INTRO} The sheet shows special attacks. Top row. First cell, air strike wind-up, airborne with the knees tucked and the cannon raised back over the head like a hammer. Second cell, air strike full extension, airborne with the cannon swung down in front and pointing diagonally down and forward, the legs trailing. Third cell, dash strike wind-up, a low charging lunge with the body leaning far forward and the bare left fist leading in front, while the cannon on the right arm is cocked back behind the body with its barrels pointing backward. Fourth cell, dash strike full extension, the same low lunge with the cannon on the right arm rammed straight forward at full reach, level with the ground, and the bare left fist pulled back behind the body. Bottom row. First cell, charge, a braced stance with the feet wide and the knees bent, the cannon held at the hip pointing right with the left hand clamped on top of it and the barrel tips lit bright orange. Second cell, charge, the same braced stance sunk a little lower and leaning back, the barrel tips at their brightest. Third cell, shoot, the cannon arm thrust straight forward at shoulder height at full reach, the left hand supporting it, the body leaning into the shot and the back leg braced. Fourth cell, shoot, the recoil, the cannon kicked up slightly with the elbow bent, the torso rocked back and the front foot lifting. ${SHEET_OUTRO}`,
    refs: [CONCEPT_ID],
    process: {
      type: 'sheet',
      set: SET,
      cols: COLS,
      rows: ROWS,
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
      bodyHeight: BODY_HEIGHT,
      fps: { airSlash: 18, dashSlash: 18, charge: 10, shoot: 18 },
      loop: { airSlash: false, dashSlash: false, charge: true, shoot: false },
    },
  },
  {
    id: 'hero-cinder-skills',
    prompt: `${SHEET_INTRO} The sheet shows two skills and the defeat. Top row. First cell, sustained fire starting, stomping the front foot down into a wide stance while swinging the cannon up toward the right. Second cell, sustained fire, a planted wide stance with the knees bent deep, the cannon levelled straight forward at waist height and the left hand clamped on top of it. Third cell, sustained fire, the same planted stance leaning back a little against the recoil, with the ring of barrels turned to a different angle. Fourth cell, overhand throw wind-up, leaning back with the left arm cocked far behind the head holding a small round explosive canister, the cannon arm forward for balance. Bottom row. First cell, overhand throw, the bare left arm whipping over the head with the canister at its highest point and the torso turning forward, the cannon on the right arm held low in front. Second cell, overhand throw follow-through, the bare left arm stretched forward and down with the hand open and empty, the body leaning over the front leg, and the cannon on the right arm still clearly visible, swung back low beside the hip. Third cell, defeated, collapsing onto one knee with the cannon muzzle planted on the ground as a prop and the head bowed, visor dim. Fourth cell, defeated, lying flat on the ground shut down with the head toward the right, visor dark. ${SHEET_OUTRO}`,
    refs: [CONCEPT_ID],
    process: {
      type: 'sheet',
      set: SET,
      cols: COLS,
      rows: ROWS,
      scaleAdjust: 1.12,
      cellAdjust: [0.95, 1, 1, 1.1, 1, 1, 1, 1],
      cells: ['skill1', 'skill1', 'skill1', 'skill2', 'skill2', 'skill2', 'down', 'down'],
      bodyHeight: BODY_HEIGHT,
      fps: { skill1: 18, skill2: 18, down: 6 },
      loop: { skill1: false, skill2: false, down: false },
    },
  },
  {
    id: 'hero-cinder-portrait',
    prompt: `Character portrait for an original video game hero, as one square image. ${STYLE_PIXEL} The exact same character as in the reference image: ${DESIGN}. A head and shoulders bust in three-quarter view, turned toward the right, centred and filling most of the image, with no cannon and no hands in view. Plain flat dark steel-blue background with nothing else on it: no text, no border, no frame, no watermark.`,
    refs: [CONCEPT_ID],
    process: { type: 'portrait', hero: 'cinder', size: 48, paletteSize: 24 },
  },
];
