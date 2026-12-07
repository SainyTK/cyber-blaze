import type { SongData } from '../types';
import { bassTimbre, harmonyTimbre, leadTimbre } from '../voices';

export const tern: SongData = {
  tempo: 150,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  swing: 0,
  level: 0.93,
  drumLevel: 0.62,
  loopSection: 1,
  scale: 'b c# d e f# g a',
  chromatic: 'a#',
  timbres: {
    lead: leadTimbre({ duty: 0.5, level: 0.24, vibratoCents: 9, vibratoHz: 4.6, echo: 0.42 }),
    harmony: harmonyTimbre({ duty: 0.125, level: 0.34, gate: 0.6, sustain: 0.35, echo: 0.34 }),
    bass: bassTimbre({ wave: 'pulse', duty: 0.5, level: 0.29, cutoff: 240, cutoffPeak: 1300 }),
  },
  patterns: {
    lead: {
      aHead: `
        f#5 - - - - - - - d5 - - - e5 - f#5 -
        b5 - - - - - - - a5 - - - f#5 - - -
        g5 - - - - - - - d5 - - - e5 - g5 -
        b5 - - - - - a5 - g5 - - - - - . .`,
      aTail: `
        a5 - - - - - - - f#5 - - - d5 - f#5 -
        a5 - - - - - b5 - a5 - - - f#5 - - -
        e5 - - - - - - - c#5 - - - e5 - a5 -
        c#6 - - - - - b5 - a5 - - - e5 - - -`,
      aClose: `
        g5 - - - - - - - e5 - - - g5 - b5 -
        e6 - - - - - d6 - b5 - - - g5 - - -
        f#5 - - - - - - - a#5 - - - c#6 - - -
        c#6 - - - - - - - a#5 - f#5 - e5 - c#5 -`,
      bHead: `
        d5 - g5 - b5 - - - a5 - g5 - d5 - - -
        e5 - a5 - c#6 - - - b5 - a5 - e5 - - -
        f#5 - b5 - d6 - - - c#6 - b5 - f#5 - - -`,
      bRise: 'b5 - - - - - - - . . f#5 - b5 - d6 -',
      bFall: 'b5 - - - - - a5 - f#5 - - - d5 - - -',
      bTail: `
        d6 - - - b5 - g5 - - - b5 - d6 - - -
        c#6 - - - a5 - e5 - - - a5 - c#6 - - -
        d6 - - - - - a5 - f#5 - - - a5 - d6 -
        a5 - - - - - - - - - - - . . . .`,
      turn: `
        e5 - g5 - b5 - g5 - e5 - g5 - b5 - e6 -
        d6 - b5 - g5 - b5 - d6 - b5 - g5 - e5 -
        c#5 - f#5 - a#5 - f#5 - c#5 - f#5 - a#5 - c#6 -
        a#5 - - - - - - - f#5 - - - - - . .`,
    },
    harmony: {
      bm: 'b4 f#5 d5 f#5 b5 f#5 d5 f#5 b4 f#5 d5 f#5 c#6 f#5 d5 f#5',
      g: 'b4 g5 d5 g5 b5 g5 d5 g5 b4 g5 d5 g5 a5 g5 d5 g5',
      d: 'a4 f#5 d5 f#5 a5 f#5 d5 f#5 a4 f#5 d5 f#5 e5 f#5 d5 f#5',
      a: 'a4 e5 c#5 e5 a5 e5 c#5 e5 a4 e5 c#5 e5 b5 e5 c#5 e5',
      em: 'b4 e5 g5 e5 b5 e5 g5 e5 b4 e5 g5 e5 d6 e5 g5 e5',
      fs: 'a#4 f#5 c#5 f#5 a#5 f#5 c#5 f#5 a#4 f#5 c#5 f#5 e5 f#5 c#5 f#5',
    },
    bass: {
      bm: 'b1 - - - - - b1 b1 - - b2 - - - f#2 -',
      g: 'g1 - - - - - g1 g1 - - g2 - - - d2 -',
      d: 'd2 - - - - - d2 d2 - - d3 - - - a2 -',
      a: 'a1 - - - - - a1 a1 - - a2 - - - e2 -',
      em: 'e2 - - - - - e2 e2 - - e3 - - - b2 -',
      fs: 'f#2 - - - - - f#2 f#2 - - f#3 - - - c#3 -',
      gRun: 'g1 - g1 - g2 - g1 - g1 - g1 - g2 - d2 -',
      aRun: 'a1 - a1 - a2 - a1 - a1 - a1 - a2 - e2 -',
      bmRun: 'b1 - b1 - b2 - b1 - b1 - b1 - b2 - f#2 -',
      dRun: 'd2 - d2 - d3 - d2 - d2 - d2 - d3 - a2 -',
      emRun: 'e2 - e2 - e3 - e2 - e2 - e2 - e3 - b2 -',
      fsRun: 'f#2 - f#2 - f#3 - f#2 - f#2 - f#2 - f#3 - c#3 -',
    },
    drums: {
      frost: 'h . h h h . h h h . h h h . h h',
      thaw: 'kh . h h h . h h kh . h h h . s s',
      open: 'kc . h h h . h h sh . h h h . kh h',
      half: 'kh . h h h . h h sh . h h h . kh h',
      halfPush: 'kh . h h h . h k sh . h h h . h o',
      lift: 'kc . h h sh . h h kh k h h sh . h h',
      full: 'kh . h h sh . h h kh k h h sh . h h',
      fill: 'kh . h h sh . h h s . s s t t m l',
      roll: 'kh . h h sh . s s t t s s m m L L',
    },
  },
  order: [
    { bars: 4, harmony: 'bm', bass: 'bm', drums: 'frost frost thaw thaw' },
    {
      bars: 8,
      lead: 'aHead aTail',
      harmony: 'bm bm g g d d a a',
      bass: 'bm bm g g d d a a',
      drums: 'open half half halfPush half half half fill',
    },
    {
      bars: 8,
      lead: 'aHead aClose',
      harmony: 'bm bm g g em em fs fs',
      bass: 'bm bm g g em em fs fs',
      drums: 'open half half halfPush half half halfPush roll',
    },
    {
      bars: 8,
      lead: 'bHead bRise bTail',
      harmony: 'g a bm bm g a d d',
      bass: 'gRun aRun bmRun bmRun gRun aRun dRun dRun',
      drums: 'lift full full full full full full fill',
    },
    {
      bars: 4,
      lead: 'bHead bFall',
      harmony: 'g a bm d',
      bass: 'gRun aRun bmRun dRun',
      drums: 'lift full full full',
    },
    {
      bars: 4,
      lead: 'turn',
      harmony: 'em em fs fs',
      bass: 'emRun emRun fsRun fsRun',
      drums: 'lift full full roll',
    },
  ],
};
