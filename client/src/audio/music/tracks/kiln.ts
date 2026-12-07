import type { SongData } from '../types';
import { bassTimbre, harmonyTimbre, leadTimbre } from '../voices';

export const kiln: SongData = {
  tempo: 180,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  swing: 0,
  level: 0.88,
  drumLevel: 0.56,
  loopSection: 2,
  scale: 'f# g a b c# d e',
  chromatic: 'c',
  timbres: {
    lead: leadTimbre({
      wave: 'saw',
      level: 0.48,
      detuneCents: 12,
      vibratoCents: 18,
      vibratoHz: 6.8,
      vibratoDelay: 0.12,
      echo: 0.24,
    }),
    harmony: harmonyTimbre({ duty: 0.125, level: 0.24, gate: 0.6, sustain: 0.4, pan: 0.32 }),
    bass: bassTimbre({ level: 0.46, gate: 0.8, cutoff: 420, cutoffPeak: 3400, resonance: 3.5 }),
  },
  patterns: {
    lead: {
      aHead: `
        f#5 - - c#5 - - f#5 - g5 - - f#5 - - e5 -
        f#5 - - - - - - - c#5 - e5 - f#5 - a5 -
        g5 - - d5 - - g5 - a5 - - g5 - - f#5 -
        g5 - - - - - - - b5 - a5 - g5 - d5 -`,
      aTail: `
        f#5 - - c#5 - - f#5 - g5 - - f#5 - - e5 -
        c#6 - - - - - b5 - a5 - - - f#5 - - -
        g5 - - b5 - - d6 - c#6 - - b5 - - g5 -
        a5 - - - - - e5 - g5 - - - - - e5 -`,
      aClose: `
        b5 - - f#5 - - b5 - d6 - - c#6 - - b5 -
        a5 - - e5 - - a5 - c#6 - - b5 - - a5 -
        g5 - - d5 - - g5 - b5 - - a5 - - g5 -
        g5 - f#5 - e5 - d5 - c#5 - d5 - e5 - g5 -`,
      dirge: `
        a5 - - - - - - - f#5 - - - - - d5 -
        b5 - - - - - - - g5 - - - - - e5 -
        c#6 - - - - - - - - - - - b5 - a5 -
        f#5 - - - - - - - - - - - . . . .
        d6 - - - - - - - a5 - - - - - f#5 -
        e6 - - - - - - - b5 - - - - - g5 -
        d6 - - - - - c#6 - b5 - - - g5 - - -
        c6 - - - - - - - g5 - - - e5 - - -`,
      blaze: `
        d5 - f#5 - b5 - f#5 - d5 - f#5 - b5 - d6 -
        c#6 - b5 - f#5 - b5 - c#6 - - - b5 - - -
        c#5 - e5 - a5 - e5 - c#5 - e5 - a5 - c#6 -
        b5 - a5 - e5 - a5 - b5 - - - a5 - - -
        b4 - d5 - g5 - d5 - b4 - d5 - g5 - b5 -
        a5 - g5 - d5 - g5 - a5 - - - g5 - - -
        e5 - g5 - c#6 - g5 - e5 - g5 - c#6 - e6 -
        c#6 - - - - - - - g5 - - - e5 - - -`,
      turn: `
        f#5 - - f#5 - - f#5 - . . f#5 - a5 - c#6 -
        g5 - - g5 - - g5 - . . g5 - b5 - d6 -
        f#5 - - f#5 - - f#5 - . . c#6 - a5 - c#6 -
        c6 - - - g5 - - - e5 - - - c5 - - -`,
    },
    harmony: {
      fsm: 'f#4 c#5 f#4 a4 f#4 c#5 f#4 a4 f#4 c#5 f#4 a4 f#4 c#5 e5 c#5',
      g: 'g4 d5 g4 b4 g4 d5 g4 b4 g4 d5 g4 b4 g4 d5 e5 d5',
      bm: 'f#4 d5 f#4 b4 f#4 d5 f#4 b4 f#4 d5 f#4 b4 f#4 d5 e5 d5',
      a: 'e4 c#5 e4 a4 e4 c#5 e4 a4 e4 c#5 e4 a4 e4 c#5 e5 c#5',
      d: 'f#4 d5 f#4 a4 f#4 d5 f#4 a4 f#4 d5 f#4 a4 f#4 d5 f#5 d5',
      em: 'g4 e5 g4 b4 g4 e5 g4 b4 g4 e5 g4 b4 g4 e5 g5 e5',
      c: 'g4 e5 g4 c5 g4 e5 g4 c5 g4 e5 g4 c5 g4 e5 g5 e5',
      csd: 'g4 e5 g4 c#5 g4 e5 g4 c#5 g4 e5 g4 c#5 g4 e5 g5 e5',
    },
    bass: {
      fsm: 'f#1 f#1 f#2 f#1 f#1 f#2 f#1 f#1 f#2 f#1 f#1 f#2 f#1 f#2 e2 f#2',
      g: 'g1 g1 g2 g1 g1 g2 g1 g1 g2 g1 g1 g2 g1 g2 f#2 g2',
      bm: 'b1 b1 b2 b1 b1 b2 b1 b1 b2 b1 b1 b2 b1 b2 a2 b2',
      a: 'a1 a1 a2 a1 a1 a2 a1 a1 a2 a1 a1 a2 a1 a2 g2 a2',
      csd: 'c#2 c#2 c#3 c#2 c#2 c#3 c#2 c#2 c#3 c#2 c#2 c#3 c#2 c#3 b2 c#3',
      cRun: 'c2 c2 c3 c2 c2 c3 c2 c2 c3 c2 c2 c3 c2 c3 c2 c3',
      dSlow: 'd2 - - - - - d2 - d2 - - - - - d2 d2',
      emSlow: 'e2 - - - - - e2 - e2 - - - - - e2 e2',
      fsmSlow: 'f#1 - - - - - f#1 - f#1 - - - - - f#2 f#1',
      gSlow: 'g1 - - - - - g1 - g1 - - - - - g2 g1',
      cSlow: 'c2 - - - - - c2 - c2 - - - c2 c2 c3 c2',
    },
    drums: {
      pulse: 'k . . . k . . . k . . . k . h h',
      build: 'k . s . k . s . k s k s S S S S',
      ignite: 'kc . k k sh . k k kh . k k sh . k k',
      gallop: 'kh . k k sh . k k kh . k k sh . k k',
      fill: 'kh . k k sh . k k s s t t m m l l',
      toll: 'kc . h . h . k . sh . h . k . k .',
      heavy: 'kh . h . h . k . sh . h . k . k .',
      heavyFill: 'kh . h . h . k . sh . s . t m l l',
      roll: 's s s s t t t t m m m m l l L L',
    },
  },
  order: [
    { bars: 2, harmony: 'fsm', drums: 'pulse' },
    { bars: 2, harmony: 'fsm', bass: 'fsm', drums: 'pulse build' },
    {
      bars: 8,
      lead: 'aHead aTail',
      harmony: 'fsm fsm g g fsm fsm g a',
      bass: 'fsm fsm g g fsm fsm g a',
      drums: 'ignite gallop gallop gallop gallop gallop gallop fill',
    },
    {
      bars: 8,
      lead: 'aHead aClose',
      harmony: 'fsm fsm g g bm a g g',
      bass: 'fsm fsm g g bm a g g',
      drums: 'ignite gallop gallop gallop gallop gallop gallop roll',
    },
    {
      bars: 8,
      lead: 'dirge',
      harmony: 'd em fsm fsm d em g c',
      bass: 'dSlow emSlow fsmSlow fsmSlow dSlow emSlow gSlow cSlow',
      drums: 'toll heavy heavy heavy heavy heavy heavy heavyFill',
    },
    {
      bars: 8,
      lead: 'blaze',
      harmony: 'bm bm a a g g csd csd',
      bass: 'bm bm a a g g csd csd',
      drums: 'ignite gallop gallop gallop gallop gallop gallop fill',
    },
    {
      bars: 4,
      lead: 'turn',
      harmony: 'fsm g fsm c',
      bass: 'fsm g fsm cRun',
      drums: 'ignite gallop gallop roll',
    },
  ],
};
