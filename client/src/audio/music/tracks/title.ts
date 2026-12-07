import type { SongData } from '../types';
import { bassTimbre, harmonyTimbre, leadTimbre } from '../voices';

export const title: SongData = {
  tempo: 140,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  swing: 0,
  level: 1.15,
  drumLevel: 0.76,
  loopSection: 1,
  scale: 'a b c d e f g',
  chromatic: 'g#',
  timbres: {
    lead: leadTimbre({ duty: 0.25, level: 0.35, detuneCents: 5, vibratoCents: 14, echo: 0.32 }),
    harmony: harmonyTimbre({ duty: 0.5, level: 0.12, gate: 0.75 }),
    bass: bassTimbre({ level: 0.42 }),
  },
  patterns: {
    lead: {
      intro: `
        [.]*32
        . . . . . . . . a4 - - c5 - - f5 -
        g5 - - - - - - - d5 - - - b4 - - -`,
      themeHead: `
        a4 - - c5 - - d5 - e5 - - - - - c5 -
        d5 - - b4 - - g4 - b4 - - - - - d5 -
        e5 - - g5 - - a5 - e5 - - - - - d5 c5
        e5 - - - - - - - . . a4 - c5 - e5 -`,
      themeTail: `
        f5 - - e5 - - c5 - a4 - - - c5 - f5 -
        g5 - - d5 - - b4 - d5 - - - g5 - b5 -
        c6 - - - a5 - g5 - e5 - - - g5 - e5 -
        e5 - - - - - - - g#5 - - - b5 - - -`,
      themeClose: `
        f5 - - e5 - - c5 - a4 - - - c5 - f5 -
        g5 - - d5 - - b4 - d5 - - - g5 - b5 -
        a5 - - - - - g5 - e5 - - - c5 - e5 -
        a5 - - - - - - - - - - - . . . .`,
      bridge: `
        f5 - - - e5 - d5 - a4 - - - d5 - e5 -
        f5 - - e5 - - d5 - b4 - - - g4 - b4 -
        e5 - - - d5 - c5 - g4 - - - c5 - d5 -
        e5 - - c5 - - a4 - c5 - - - - - . .
        d5 - - f5 - - a5 - g5 - - - f5 - e5 -
        d5 - - g5 - - b5 - a5 - - - g5 - d5 -
        e5 - - - - - - - b4 - - e5 - - g#5 -
        b5 - - - - - - - - - - - e5 - g#5 b5`,
      turn: `
        c6 - - a5 - - f5 - a5 - - c6 - - a5 -
        d6 - - b5 - - g5 - b5 - - d6 - - b5 -
        e6 - - - - - c6 - a5 - - - e5 - - -
        g#5 - - - e5 - - - b4 - - - e5 - g#5 -`,
    },
    harmony: {
      f: 'f4 a4 c5 f5 c5 a4 f4 a4 c5 f5 c5 a4 f4 a4 c5 a4',
      g: 'g4 b4 d5 g5 d5 b4 g4 b4 d5 g5 d5 b4 g4 b4 d5 b4',
      am: 'e4 a4 c5 e5 c5 a4 e4 a4 c5 e5 c5 a4 e4 a4 c5 a4',
      c: 'e4 g4 c5 e5 c5 g4 e4 g4 c5 e5 c5 g4 e4 g4 c5 g4',
      e: 'e4 g#4 b4 e5 b4 g#4 e4 g#4 b4 e5 b4 g#4 e4 g#4 b4 g#4',
      dm: 'f4 a4 d5 f5 d5 a4 f4 a4 d5 f5 d5 a4 f4 a4 d5 a4',
    },
    bass: {
      f: 'f2 - - f2 - - f2 - f2 - f2 - f3 - c3 -',
      g: 'g2 - - g2 - - g2 - g2 - g2 - g3 - d3 -',
      am: 'a1 - - a1 - - a1 - a1 - a1 - a2 - e2 -',
      c: 'c2 - - c2 - - c2 - c2 - c2 - c3 - g2 -',
      e: 'e2 - - e2 - - e2 - e2 - e2 - e3 - b2 -',
      dm: 'd2 - - d2 - - d2 - d2 - d2 - d3 - a2 -',
      pedal: 'a1 - - - - - - - - - - - a1 - a1 -',
    },
    drums: {
      dawn: 'kc . . . . . . . . . . . h . h .',
      rise: 'k . . k . . k . s . . . s . s s',
      charge: 'k . . k . . k . s s s s S S S S',
      anthem: 'kc . h h sh . h . kh k h h sh . h .',
      beat: 'kh . h h sh . h . kh k h h sh . h .',
      march: 'kh . s s sh . h . kh . s s sh . s s',
      crest: 'kc . s s sh . h . kh . s s sh . s s',
      fill: 'kh . h h sh . h . s . s s t t m l',
      roll: 'kh . s s sh . s s t t s s m m L L',
    },
  },
  order: [
    {
      bars: 4,
      lead: 'intro',
      harmony: 'am am f g',
      bass: 'pedal pedal f g',
      drums: 'dawn dawn rise charge',
    },
    {
      bars: 8,
      lead: 'themeHead themeTail',
      harmony: 'am g c am f g c e',
      bass: 'am g c am f g c e',
      drums: 'anthem beat beat beat beat beat beat fill',
    },
    {
      bars: 8,
      lead: 'themeHead themeClose',
      harmony: 'am g c am f g am am',
      bass: 'am g c am f g am am',
      drums: 'anthem beat beat beat beat beat beat roll',
    },
    {
      bars: 8,
      lead: 'bridge',
      harmony: 'dm g c am dm g e e',
      bass: 'dm g c am dm g e e',
      drums: 'crest march march march march march march fill',
    },
    {
      bars: 4,
      lead: 'turn',
      harmony: 'f g am e',
      bass: 'f g am e',
      drums: 'anthem beat beat roll',
    },
  ],
};
