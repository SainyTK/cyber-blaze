import type { SongData } from '../types';
import { bassTimbre, harmonyTimbre, leadTimbre } from '../voices';

export const lobby: SongData = {
  tempo: 112,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  swing: 0.12,
  level: 0.85,
  drumLevel: 0.6,
  loopSection: 1,
  scale: 'a b c d e f g',
  chromatic: 'g#',
  timbres: {
    lead: leadTimbre({
      wave: 'triangle',
      level: 0.42,
      vibratoCents: 8,
      vibratoHz: 4.8,
      vibratoDelay: 0.3,
      echo: 0.4,
    }),
    harmony: harmonyTimbre({ duty: 0.125, level: 0.25, gate: 0.7, echo: 0.4, pan: 0.3 }),
    bass: bassTimbre({ wave: 'triangle', level: 0.5, cutoff: 600, cutoffPeak: 900, gate: 0.9 }),
  },
  patterns: {
    lead: {
      themeHead: `
        a4 - - c5 - - d5 - e5 - - - - - - -
        d5 - - b4 - - g4 - b4 - - - - - - -
        e5 - - g5 - - a5 - e5 - - - - - - -
        . . . . . . . . . . a4 - c5 - e5 -`,
      themeTail: `
        f5 - - e5 - - c5 - a4 - - - - - - -
        g5 - - d5 - - b4 - d5 - - - - - - -
        c5 - - e5 - - g5 - e5 - - - - - - -
        e5 - - - - - - - g#4 - - - b4 - - -`,
      themeClose: `
        f5 - - e5 - - c5 - a4 - - - - - - -
        g5 - - d5 - - b4 - d5 - - - - - - -
        a4 - - c5 - - e5 - a5 - - - - - - -
        e5 - - - - - - - c5 - - - a4 - - -`,
      bridge: `
        f5 - - - e5 - d5 - a4 - - - - - - -
        f5 - - e5 - - d5 - b4 - - - - - - -
        e5 - - - d5 - c5 - g4 - - - - - - -
        e5 - - c5 - - a4 - - - - - . . . .
        d5 - - f5 - - a5 - g5 - - - - - - -
        d5 - - g5 - - b5 - a5 - - - g5 - - -
        e5 - - - - - - - b4 - - - - - g#4 -
        b4 - - - - - - - - - - - . . . .`,
      turn: `
        c5 - - a4 - - f4 - a4 - - - c5 - - -
        d5 - - b4 - - g4 - b4 - - - d5 - - -
        e5 - - - - - c5 - a4 - - - - - - -
        g#4 - - - - - b4 - - - e5 - - - . .`,
    },
    harmony: {
      f: 'f3 - c4 - a3 - c4 - f3 - c4 - a3 - c4 -',
      g: 'g3 - d4 - b3 - d4 - g3 - d4 - b3 - d4 -',
      am: 'a3 - e4 - c4 - e4 - a3 - e4 - c4 - e4 -',
      c: 'g3 - e4 - c4 - e4 - g3 - e4 - c4 - e4 -',
      e: 'g#3 - e4 - b3 - e4 - g#3 - e4 - b3 - e4 -',
      dm: 'f3 - d4 - a3 - d4 - f3 - d4 - a3 - d4 -',
    },
    bass: {
      f: 'f2 - - - - - f2 - - - c3 - - - f2 -',
      g: 'g2 - - - - - g2 - - - d3 - - - g2 -',
      am: 'a1 - - - - - a1 - - - e2 - - - a1 -',
      c: 'c2 - - - - - c2 - - - g2 - - - c2 -',
      e: 'e2 - - - - - e2 - - - b2 - - - e2 -',
      dm: 'd2 - - - - - d2 - - - a2 - - - d2 -',
    },
    drums: {
      idle: 'k . h . g . h . k . h k g . h .',
      sway: 'k . h . g . h . k . h . g . g g',
      hush: 'h . . . g . h . . . h . g . h .',
    },
  },
  order: [
    { bars: 4, harmony: 'am am f g', bass: 'am am f g', drums: 'hush hush hush sway' },
    {
      bars: 8,
      lead: 'themeHead themeTail',
      harmony: 'am g c am f g c e',
      bass: 'am g c am f g c e',
      drums: 'idle idle idle sway',
    },
    {
      bars: 8,
      lead: 'themeHead themeClose',
      harmony: 'am g c am f g am am',
      bass: 'am g c am f g am am',
      drums: 'idle idle idle sway',
    },
    {
      bars: 8,
      lead: 'bridge',
      harmony: 'dm g c am dm g e e',
      bass: 'dm g c am dm g e e',
      drums: 'idle idle idle sway',
    },
    {
      bars: 4,
      lead: 'turn',
      harmony: 'f g am e',
      bass: 'f g am e',
      drums: 'idle idle idle sway',
    },
  ],
};
