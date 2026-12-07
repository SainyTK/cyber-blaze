import type { SongData } from '../types';
import { bassTimbre, harmonyTimbre, leadTimbre } from '../voices';

export const skyhook: SongData = {
  tempo: 172,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  swing: 0,
  level: 1,
  drumLevel: 0.64,
  loopSection: 1,
  scale: 'd e f# g a b c#',
  chromatic: 'c',
  timbres: {
    lead: leadTimbre({
      duty: 0.375,
      level: 0.32,
      detuneCents: 7,
      vibratoCents: 16,
      vibratoHz: 6.2,
      vibratoDelay: 0.14,
      echo: 0.34,
    }),
    harmony: harmonyTimbre({ wave: 'triangle', level: 0.22, gate: 0.75, sustain: 0.6, pan: -0.28 }),
    bass: bassTimbre({ wave: 'pulse', duty: 0.25, level: 0.36, cutoff: 380, cutoffPeak: 2800 }),
  },
  patterns: {
    lead: {
      intro: `
        [.]*32
        . . . . . . . . . . . . a4 - d5 -
        a5 - - - - - - - f#5 - - - d5 - - -`,
      aHead: `
        a4 - - - d5 - - - a5 - - - - - f#5 -
        e5 - - - - - c#5 - e5 - - - a5 - - -
        b4 - - - f#5 - - - b5 - - - - - a5 -
        g5 - - - - - d5 - b4 - - - d5 - g5 -`,
      aTail: `
        a5 - - - d5 - - - d6 - - - - - a5 -
        c#6 - - - - - a5 - e5 - - - a5 - c#6 -
        b5 - - - g5 - - - d5 - - - g5 - b5 -
        a5 - - - - - - - e5 - - - c#5 - e5 -`,
      aClose: `
        g5 - - - e5 - - - b5 - - - - - g5 -
        d6 - - - - - b5 - g5 - - - b5 - d6 -
        e6 - - - - - - - c#6 - - - a5 - - -
        e5 - a5 - c#6 - a5 - e5 - a5 - c#6 - e6 -`,
      bHead: `
        d6 - - - - - b5 - - - g5 - - - b5 -
        c#6 - - - - - a5 - - - e5 - - - a5 -
        a5 - - - - - f#5 - - - c#5 - - - f#5 -
        b5 - - - - - - - f#5 - - - d5 - f#5 -`,
      bTail: `
        g5 - - - b5 - - - d6 - - - - - b5 -
        a5 - - - c#6 - - - e6 - - - - - c#6 -
        c6 - - - - - g5 - e5 - - - g5 - c6 -
        c#6 - - - - - - - a5 - - - e5 - a5 -`,
      bClose: `
        e5 - - - b5 - - - g5 - - - e6 - - -
        d6 - - - - - b5 - g5 - - - d5 - g5 -
        a5 - - - - - - - c#6 - - - - - e6 -
        d6 - - - c#6 - - - a5 - - - - - . .`,
      turn: `
        g4 - b4 - d5 - g5 - b5 - d6 - b5 - g5 -
        a4 - c#5 - e5 - a5 - c#6 - e6 - c#6 - a5 -
        g4 - c5 - e5 - g5 - c6 - e6 - c6 - g5 -
        e5 - - - a5 - - - c#6 - - - a5 - e5 -`,
    },
    harmony: {
      d: 'd4 a4 d5 f#5 a5 f#5 d5 a4 d4 a4 d5 f#5 a5 f#5 d5 a4',
      a: 'c#4 a4 c#5 e5 a5 e5 c#5 a4 c#4 a4 c#5 e5 a5 e5 c#5 a4',
      bm: 'd4 b4 d5 f#5 b5 f#5 d5 b4 d4 b4 d5 f#5 b5 f#5 d5 b4',
      g: 'd4 g4 b4 d5 g5 d5 b4 g4 d4 g4 b4 d5 g5 d5 b4 g4',
      em: 'e4 g4 b4 e5 g5 e5 b4 g4 e4 g4 b4 e5 g5 e5 b4 g4',
      fsm: 'c#4 f#4 a4 c#5 f#5 c#5 a4 f#4 c#4 f#4 a4 c#5 f#5 c#5 a4 f#4',
      c: 'e4 g4 c5 e5 g5 e5 c5 g4 e4 g4 c5 e5 g5 e5 c5 g4',
    },
    bass: {
      d: 'd2 - d3 - d2 - d3 - d2 - d3 - d2 - a2 d3',
      a: 'a1 - a2 - a1 - a2 - a1 - a2 - a1 - e2 a2',
      bm: 'b1 - b2 - b1 - b2 - b1 - b2 - b1 - f#2 b2',
      g: 'g1 - g2 - g1 - g2 - g1 - g2 - g1 - d2 g2',
      em: 'e2 - e3 - e2 - e3 - e2 - e3 - e2 - b2 e3',
      fsm: 'f#2 - f#3 - f#2 - f#3 - f#2 - f#3 - f#2 - c#3 f#3',
      c: 'c2 - c3 - c2 - c3 - c2 - c3 - c2 - g2 c3',
      pedal: 'd2 - - - - - - - d2 - - - d2 - d3 -',
    },
    drums: {
      tick: 'h . . . h . . . h . . . h . h h',
      build: 'k . h . k . h . k . s . s s S S',
      launch: 'kc . o . ks . o . k . o . ks . o .',
      beat: 'k . o . ks . o . k . o . ks . o .',
      push: 'k . o . ks . o . k . o k ks . o s',
      soar: 'kh h o h ksh h o h kh h o h ksh h o h',
      crest: 'kc h o h ksh h o h kh h o h ksh h o h',
      fill: 'k . o . ks . o . s s s s t t m l',
      roll: 'k . o . ks . s s t t t t m m L L',
    },
  },
  order: [
    { bars: 4, lead: 'intro', harmony: 'd', bass: 'pedal', drums: 'tick tick tick build' },
    {
      bars: 8,
      lead: 'aHead aTail',
      harmony: 'd a bm g d a g a',
      bass: 'd a bm g d a g a',
      drums: 'launch beat beat push beat beat beat fill',
    },
    {
      bars: 8,
      lead: 'aHead aClose',
      harmony: 'd a bm g em g a a',
      bass: 'd a bm g em g a a',
      drums: 'launch beat beat push beat beat push roll',
    },
    {
      bars: 8,
      lead: 'bHead bTail',
      harmony: 'g a fsm bm g a c a',
      bass: 'g a fsm bm g a c a',
      drums: 'crest soar soar soar soar soar soar fill',
    },
    {
      bars: 8,
      lead: 'bHead bClose',
      harmony: 'g a fsm bm em g a a',
      bass: 'g a fsm bm em g a a',
      drums: 'crest soar soar soar soar soar soar roll',
    },
    {
      bars: 4,
      lead: 'turn',
      harmony: 'g a c a',
      bass: 'g a c a',
      drums: 'launch beat push roll',
    },
  ],
};
