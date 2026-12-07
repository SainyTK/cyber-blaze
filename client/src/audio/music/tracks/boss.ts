import type { SongData } from '../types';
import { bassTimbre, harmonyTimbre, leadTimbre } from '../voices';

export const boss: SongData = {
  tempo: 190,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  swing: 0,
  level: 0.92,
  drumLevel: 0.63,
  loopSection: 1,
  scale: 'c d eb f g ab bb',
  chromatic: 'b f# db',
  timbres: {
    lead: leadTimbre({
      duty: 0.2,
      level: 0.48,
      detuneCents: 14,
      vibratoCents: 20,
      vibratoHz: 7.2,
      vibratoDelay: 0.1,
      echo: 0.2,
    }),
    harmony: harmonyTimbre({ wave: 'saw', level: 0.18, gate: 0.55, sustain: 0.4, pan: -0.3 }),
    bass: bassTimbre({ level: 0.42, gate: 0.8, cutoff: 480, cutoffPeak: 3800, resonance: 5 }),
  },
  patterns: {
    lead: {
      alarm: `
        c6 - f#5 - c6 - f#5 - c6 - f#5 - c6 - f#5 -
        c6 - f#5 - c6 - f#5 - c6 - f#5 - c6 - f#5 -
        c6 f#5 c6 f#5 c6 f#5 c6 f#5 c6 f#5 c6 f#5 c6 f#5 c6 f#5
        g5 - - - ab5 - - - b5 - - - d6 - - -`,
      aHead: `
        g5 g5 . g5 . . c6 - bb5 - g5 - eb5 - g5 -
        f5 f5 . f5 . . eb5 - d5 - eb5 - c5 - - -
        ab5 ab5 . ab5 . . c6 - bb5 - ab5 - eb5 - ab5 -
        bb5 bb5 . bb5 . . d6 - c6 - bb5 - f5 - d5 -`,
      aTail: `
        g5 g5 . g5 . . c6 - eb6 - d6 - c6 - g5 -
        bb5 - - ab5 - - g5 - f5 - - eb5 - - d5 -
        c5 - eb5 - ab5 - c6 - bb5 - ab5 - g5 - f5 -
        g5 - - - - - - - b5 - - - d6 - - -`,
      aClose: `
        ab5 - - f5 - - c5 - f5 - - ab5 - - c6 -
        b5 - - g5 - - d5 - g5 - - b5 - - d6 -
        eb6 - - - d6 - c6 - g5 - - - eb5 - g5 -
        d5 - g5 - b5 - d6 - b5 - g5 - d5 - b4 -`,
      siege: `
        c6 - - - - - ab5 - f5 - - - ab5 - c6 -
        bb5 - - - ab5 - f5 - c5 - - - f5 - ab5 -
        g5 - - - - - eb5 - c5 - - - eb5 - g5 -
        c6 - - - bb5 - g5 - eb5 - - - . . . .
        db6 - - - - - ab5 - f5 - - - ab5 - db6 -
        eb6 - - - db6 - ab5 - f5 - - - ab5 - db6 -
        b5 - - - - - g5 - d5 - - - g5 - b5 -
        d6 - - - - - - - b5 - ab5 - g5 - f5 -`,
      klaxon: `
        c6 - f#5 - c6 - f#5 - c6 - f#5 - c6 - f#5 -
        c6 - f#5 - c6 - f#5 - c6 f#5 c6 f#5 c6 f#5 c6 f#5
        db6 - ab5 - db6 - ab5 - db6 - ab5 - db6 - ab5 -
        d6 - b5 - d6 - b5 - d6 b5 d6 b5 g5 b5 d6 b5`,
      turn: `
        c5 - eb5 - ab5 - eb5 - c6 - ab5 - eb5 - ab5 -
        d5 - f5 - bb5 - f5 - d6 - bb5 - f5 - bb5 -
        g5 - - g5 - - g5 - b5 - - b5 - - b5 -
        d6 - - d6 - - d6 - f5 g5 ab5 bb5 b5 - d6 -`,
    },
    harmony: {
      alarm: 'f#4 - c5 - f#4 - c5 - f#4 - c5 - f#4 - c5 -',
      cm: 'c4 g4 eb4 g4 c5 g4 eb4 g4 c4 g4 eb4 g4 c5 g4 eb4 g4',
      ab: 'c4 ab4 eb4 ab4 c5 ab4 eb4 ab4 c4 ab4 eb4 ab4 c5 ab4 eb4 ab4',
      bb: 'd4 bb4 f4 bb4 d5 bb4 f4 bb4 d4 bb4 f4 bb4 d5 bb4 f4 bb4',
      g: 'b3 g4 d4 g4 b4 g4 d4 g4 b3 g4 d4 g4 b4 g4 d4 g4',
      fm: 'c4 ab4 f4 ab4 c5 ab4 f4 ab4 c4 ab4 f4 ab4 c5 ab4 f4 ab4',
      db: 'db4 ab4 f4 ab4 db5 ab4 f4 ab4 db4 ab4 f4 ab4 db5 ab4 f4 ab4',
    },
    bass: {
      stab: 'c2 - - - - - - - . . . . c2 - c2 -',
      cm: 'c2 c2 c3 c2 c2 c2 c3 c2 c2 c2 c3 c2 c2 c3 bb2 c3',
      ab: 'ab1 ab1 ab2 ab1 ab1 ab1 ab2 ab1 ab1 ab1 ab2 ab1 ab1 ab2 eb2 ab2',
      bb: 'bb1 bb1 bb2 bb1 bb1 bb1 bb2 bb1 bb1 bb1 bb2 bb1 bb1 bb2 ab2 bb2',
      g: 'g1 g1 g2 g1 g1 g1 g2 g1 g1 g1 g2 g1 g1 g2 f2 g2',
      fm: 'f1 f1 f2 f1 f1 f1 f2 f1 f1 f1 f2 f1 f1 f2 eb2 f2',
      db: 'db2 db2 db3 db2 db2 db2 db3 db2 db2 db2 db3 db2 db2 db3 ab2 db3',
    },
    drums: {
      siren: 'kc . . . . . . . k . . . k . k .',
      charge: 'k . k . k . k . s s s s S S S S',
      strike: 'kc . h k sh . h k kh k h . sh . h k',
      beat: 'kh . h k sh . h k kh k h . sh . h k',
      storm: 'kh h kh h sh h kh h kh h kh h sh h kh k',
      crest: 'kc h kh h sh h kh h kh h kh h sh h kh k',
      halt: 'kc . . . . . k . s . . . . . k k',
      fill: 'kh . h k sh . h k s s t t m m l l',
      roll: 's . s . s s s s t t m m l l L L',
    },
  },
  order: [
    {
      bars: 4,
      lead: 'alarm',
      harmony: 'alarm alarm alarm g',
      bass: 'stab stab cm g',
      drums: 'siren siren charge roll',
    },
    {
      bars: 8,
      lead: 'aHead aTail',
      harmony: 'cm cm ab bb cm cm ab g',
      bass: 'cm cm ab bb cm cm ab g',
      drums: 'strike beat beat beat beat beat beat fill',
    },
    {
      bars: 8,
      lead: 'aHead aClose',
      harmony: 'cm cm ab bb fm g cm g',
      bass: 'cm cm ab bb fm g cm g',
      drums: 'strike beat beat beat beat beat beat roll',
    },
    {
      bars: 8,
      lead: 'siege',
      harmony: 'fm fm cm cm db db g g',
      bass: 'fm fm cm cm db db g g',
      drums: 'crest storm storm storm storm storm storm fill',
    },
    {
      bars: 4,
      lead: 'klaxon',
      harmony: 'alarm alarm db g',
      bass: 'stab stab db g',
      drums: 'halt halt halt roll',
    },
    {
      bars: 4,
      lead: 'turn',
      harmony: 'ab bb g g',
      bass: 'ab bb g g',
      drums: 'strike beat beat roll',
    },
  ],
};
