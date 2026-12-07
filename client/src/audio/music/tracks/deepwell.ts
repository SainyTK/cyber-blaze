import type { SongData } from '../types';
import { bassTimbre, harmonyTimbre, leadTimbre } from '../voices';

export const deepwell: SongData = {
  tempo: 156,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  swing: 0,
  level: 1,
  drumLevel: 0.6,
  loopSection: 1,
  scale: 'g a bb c d eb f',
  chromatic: 'f# ab',
  timbres: {
    lead: leadTimbre({
      wave: 'saw',
      level: 0.42,
      detuneCents: 6,
      vibratoCents: 10,
      vibratoHz: 5,
      cutoff: 1100,
      cutoffPeak: 3000,
      cutoffDecay: 0.18,
      resonance: 1.4,
      echo: 0.36,
    }),
    harmony: harmonyTimbre({ duty: 0.25, level: 0.17, gate: 0.85, echo: 0.4, pan: -0.3 }),
    bass: bassTimbre({ level: 0.4, gate: 0.95, cutoff: 190, cutoffPeak: 1000, resonance: 4 }),
  },
  patterns: {
    lead: {
      aHead: `
        d5 - - - - - c5 d5 - - bb4 - - - g4 -
        a4 - - bb4 - - - - . . g4 - a4 - bb4 -
        bb4 - - - - - g4 bb4 - - eb5 - - - d5 -
        c5 - - bb4 - - - - . . g4 - bb4 - c5 -`,
      aTail: `
        eb5 - - - - - d5 eb5 - - c5 - - - g4 -
        c5 - - d5 - - eb5 - - - d5 - c5 - - -
        d5 - - - - - - - f#4 - - a4 - - d5 -
        c5 - - - bb4 - a4 - f#4 - - - a4 - - -`,
      aClose: `
        eb5 - - - - - d5 eb5 - - g5 - - - eb5 -
        eb5 - - c5 - - ab4 - - - c5 - eb5 - - -
        d5 - - - - - - - a4 - - d5 - - f#5 -
        f#5 - - - - - - - d5 - a4 - f#4 - a4 -`,
      surge: `
        g4 - bb4 - eb5 - - - c5 - - - bb4 - - -
        a4 - c5 - f5 - - - eb5 - - - c5 - - -
        bb4 - d5 - g5 - - - f5 - - - d5 - - -
        g5 - - - - - f5 - d5 - - - bb4 - d5 -
        eb5 - - - g5 - - - bb5 - - - g5 - eb5 -
        f5 - - - a5 - - - c6 - - - a5 - f5 -
        bb5 - - - - - a5 - f5 - - - d5 - f5 -
        f#5 - - - - - - - d5 - - - a4 - - -`,
      sonar: `
        g5 - - eb5 - - c5 - . . . . . . . .
        g5 - - eb5 - - c5 - - - - - . . . .
        ab5 - - eb5 - - c5 - . . . . . . . .
        ab5 - - eb5 - - c5 - - - eb5 - ab5 - - -`,
      turn: `
        g5 - - - - - d5 - bb4 - - - d5 - g5 -
        bb5 - - - - - a5 - g5 - - - d5 - - -
        c5 - eb5 - ab5 - eb5 - c5 - eb5 - ab5 - c6 -
        a5 - - - f#5 - - - d5 - - - c5 - - -`,
    },
    harmony: {
      gm: 'g3 - d4 - bb3 - d4 - g3 - d4 - bb3 - d4 -',
      eb: 'g3 - eb4 - bb3 - eb4 - g3 - eb4 - bb3 - eb4 -',
      cm: 'g3 - eb4 - c4 - eb4 - g3 - eb4 - c4 - eb4 -',
      d: 'f#3 - d4 - a3 - d4 - f#3 - d4 - a3 - d4 -',
      f: 'a3 - f4 - c4 - f4 - a3 - f4 - c4 - f4 -',
      bb: 'bb3 - f4 - d4 - f4 - bb3 - f4 - d4 - f4 -',
      ab: 'ab3 - eb4 - c4 - eb4 - ab3 - eb4 - c4 - eb4 -',
    },
    bass: {
      gm: 'g1 g2 d2 g2 g1 g2 d2 g2 g1 g2 d2 g2 f2 g2 d2 bb1',
      eb: 'eb2 eb3 bb2 eb3 eb2 eb3 bb2 eb3 eb2 eb3 bb2 eb3 d3 eb3 bb2 g2',
      cm: 'c2 c3 g2 c3 c2 c3 g2 c3 c2 c3 g2 c3 bb2 c3 g2 eb2',
      d: 'd2 d3 a2 d3 d2 d3 a2 d3 d2 d3 a2 d3 c3 d3 a2 f#2',
      f: 'f1 f2 c2 f2 f1 f2 c2 f2 f1 f2 c2 f2 eb2 f2 c2 a1',
      bb: 'bb1 bb2 f2 bb2 bb1 bb2 f2 bb2 bb1 bb2 f2 bb2 a2 bb2 f2 d2',
      ab: 'ab1 ab2 eb2 ab2 ab1 ab2 eb2 ab2 ab1 ab2 eb2 ab2 f2 ab2 eb2 c2',
    },
    drums: {
      drip: 'k . . . . . h . . . k . . . h .',
      swell: 'k . . . l . h . k . l . m . t t',
      open: 'kc . h . sh . l . k k h . sh . m l',
      beat: 'k . h . sh . l . k k h . sh . m l',
      surge: 'kh . h h sh . h k kh . h h sh . h k',
      crest: 'kc . h h sh . h k kh . h h sh . h k',
      sparse: 'k . . . s . . l . . k . s . l .',
      fill: 'k . s . l l m m s s t t m m l l',
    },
  },
  order: [
    { bars: 4, harmony: 'gm', bass: 'gm', drums: 'drip drip drip swell' },
    {
      bars: 8,
      lead: 'aHead aTail',
      harmony: 'gm gm eb eb cm cm d d',
      bass: 'gm gm eb eb cm cm d d',
      drums: 'open beat beat beat beat beat beat fill',
    },
    {
      bars: 8,
      lead: 'aHead aClose',
      harmony: 'gm gm eb eb cm ab d d',
      bass: 'gm gm eb eb cm ab d d',
      drums: 'open beat beat beat beat beat beat fill',
    },
    {
      bars: 8,
      lead: 'surge',
      harmony: 'eb f gm gm eb f bb d',
      bass: 'eb f gm gm eb f bb d',
      drums: 'crest surge surge surge surge surge surge fill',
    },
    {
      bars: 4,
      lead: 'sonar',
      harmony: 'cm cm ab ab',
      bass: 'cm cm ab ab',
      drums: 'sparse sparse sparse swell',
    },
    {
      bars: 4,
      lead: 'turn',
      harmony: 'gm gm ab d',
      bass: 'gm gm ab d',
      drums: 'crest surge surge fill',
    },
  ],
};
