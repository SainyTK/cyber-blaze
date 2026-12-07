import type { SongData } from '../types';
import { bassTimbre, harmonyTimbre, leadTimbre } from '../voices';

export const meridian: SongData = {
  tempo: 164,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  swing: 0,
  level: 1,
  drumLevel: 0.72,
  loopSection: 1,
  scale: 'e f# g a b c d',
  chromatic: 'd#',
  timbres: {
    lead: leadTimbre({ duty: 0.25, level: 0.36, vibratoCents: 14, echo: 0.3 }),
    harmony: harmonyTimbre({ duty: 0.5, gate: 0.7 }),
    bass: bassTimbre({ wave: 'saw' }),
  },
  patterns: {
    lead: {
      intro: `
        [.]*32
        . . . . . . . . e5 - - g5 - - e5 -
        f#5 - - - - - d5 - a4 - - - . . . .`,
      aHead: `
        b4 - e5 - - - f#5 - g5 - - - - - f#5 e5
        g5 - - e5 - - c5 - e5 - - - - - . .
        a4 - d5 - - - e5 - f#5 - - - - - g5 a5
        b5 - - - - - a5 - g5 - - - e5 - - -`,
      aTail: `
        b4 - e5 - - - f#5 - g5 - - - - - f#5 e5
        g5 - - e5 - - c5 - e5 - - - - - e5 g5
        a5 - - - g5 - f#5 - d5 - - - f#5 - a5 -
        b5 - - - - - - - f#5 - - - d#5 - f#5 -`,
      aClose: `
        g5 - - - e5 - c5 - e5 - - - g5 - c6 -
        a5 - - - f#5 - d5 - f#5 - - - a5 - d6 -
        b5 - - - - - a5 - g5 - - - f#5 - g5 -
        e5 - - - - - - - . . . . b4 - d5 -`,
      bHead: `
        e5 - - g5 - - c6 - g5 - - - e5 - - -
        f#5 - - a5 - - d6 - a5 - - - f#5 - - -
        g5 - - b5 - - d6 - b5 - - - a5 - g5 -
        e5 - - - - - - - - - - - b4 - e5 f#5`,
      bTail: `
        g5 - - - e5 - c5 - e5 - - g5 - - e5 -
        a5 - - - f#5 - d5 - f#5 - - a5 - - f#5 -
        b5 - - - - - a5 g5 - - f#5 - g5 - - -
        e5 - - - - - - - - - - - . . b4 d5`,
      bClimb: `
        a5 - - - e5 - c5 - e5 - - a5 - - c6 -
        d6 - - - a5 - f#5 - a5 - - d6 - - a5 -
        b5 - - - - - - - f#5 - - - b5 - - -
        d#6 - - - - - - - b5 - f#5 - d#5 - b4 -`,
      turn: `
        e5 - b4 e5 g5 - e5 - b4 - e5 - g5 - b5 -
        a5 - f#5 d5 f#5 - d5 - a4 - d5 - f#5 - a5 -
        g5 - e5 c5 e5 - c5 - g4 - c5 - e5 - g5 -
        f#5 - - - d#5 - - - b4 - d#5 - f#5 - b5 -`,
    },
    harmony: {
      sEm: '. . g4 b4 . . g4 b4 . . g4 b4 . . g4 b4',
      sC: '. . e4 g4 . . e4 g4 . . e4 g4 . . e4 g4',
      sD: '. . f#4 a4 . . f#4 a4 . . f#4 a4 . . f#4 a4',
      sB: '. . f#4 b4 . . f#4 b4 . . d#4 f#4 . . d#4 f#4',
      em: 'e4 g4 b4 e5 b4 g4 e4 g4 b4 e5 b4 g4 e4 g4 b4 g4',
      c: 'e4 g4 c5 e5 c5 g4 e4 g4 c5 e5 c5 g4 e4 g4 c5 g4',
      d: 'd4 f#4 a4 d5 a4 f#4 d4 f#4 a4 d5 a4 f#4 d4 f#4 a4 f#4',
      g: 'd4 g4 b4 d5 b4 g4 d4 g4 b4 d5 b4 g4 d4 g4 b4 g4',
      am: 'e4 a4 c5 e5 c5 a4 e4 a4 c5 e5 c5 a4 e4 a4 c5 a4',
      b: 'd#4 f#4 b4 d#5 b4 f#4 d#4 f#4 b4 d#5 b4 f#4 d#4 f#4 b4 f#4',
    },
    bass: {
      em: 'e2 - e2 e2 e3 - e2 e2 e2 - e2 e2 e3 - b2 d3',
      c: 'c2 - c2 c2 c3 - c2 c2 c2 - c2 c2 c3 - g2 c3',
      d: 'd2 - d2 d2 d3 - d2 d2 d2 - d2 d2 d3 - a2 d3',
      g: 'g2 - g2 g2 g3 - g2 g2 g2 - g2 g2 g3 - d3 g2',
      am: 'a2 - a2 a2 a3 - a2 a2 a2 - a2 a2 a3 - e3 a2',
      b: 'b1 - b1 b1 b2 - b1 b1 b1 - b1 b1 b2 - f#2 b2',
      hold: 'e2 - - - - - - - e2 - - - - - e2 e2',
    },
    drums: {
      count: 'k . h . h . h . k . h . h . h .',
      build: 's . s . s . s . s s s s S S S S',
      crash: 'kc . h . sh . h k kh . h . sh . h .',
      beat: 'kh . h . sh . h k kh . h . sh . h .',
      push: 'kh . h . sh . h k kh . h k sh . o .',
      ride: 'kh h h h sh h h k kh h kh h sh h h o',
      lift: 'kc h h h sh h h k kh h kh h sh h h o',
      fill: 'kh . h . sh . h . s s t t m m l l',
      roll: 'kh . h k sh . s s t t s s m m L L',
    },
  },
  order: [
    {
      bars: 4,
      lead: 'intro',
      harmony: 'em em c d',
      bass: 'hold hold c d',
      drums: 'count count count build',
    },
    {
      bars: 8,
      lead: 'aHead aTail',
      harmony: 'sEm sC sD sEm sEm sC sD sB',
      bass: 'em c d em em c d b',
      drums: 'crash beat beat push beat beat beat fill',
    },
    {
      bars: 8,
      lead: 'aHead aClose',
      harmony: 'sEm sC sD sEm sC sD sEm sEm',
      bass: 'em c d em c d em em',
      drums: 'crash beat beat push beat beat push roll',
    },
    {
      bars: 8,
      lead: 'bHead bTail',
      harmony: 'c d g em c d em em',
      bass: 'c d g em c d em em',
      drums: 'lift ride ride ride ride ride ride fill',
    },
    {
      bars: 8,
      lead: 'bHead bClimb',
      harmony: 'c d g em am d b b',
      bass: 'c d g em am d b b',
      drums: 'lift ride ride ride ride ride push roll',
    },
    {
      bars: 4,
      lead: 'turn',
      harmony: 'em d c b',
      bass: 'em d c b',
      drums: 'crash beat push roll',
    },
  ],
};
