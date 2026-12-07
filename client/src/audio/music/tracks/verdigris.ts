import type { SongData } from '../types';
import { bassTimbre, harmonyTimbre, leadTimbre } from '../voices';

export const verdigris: SongData = {
  tempo: 160,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  swing: 0.16,
  level: 1.45,
  drumLevel: 0.66,
  loopSection: 1,
  scale: 'c d eb f g a bb',
  chromatic: 'f# b',
  timbres: {
    lead: leadTimbre({
      duty: 0.125,
      level: 0.42,
      gate: 0.78,
      vibratoCents: 8,
      vibratoDelay: 0.2,
      echo: 0.3,
    }),
    harmony: harmonyTimbre({ duty: 0.25, level: 0.18, gate: 0.5, echo: 0.22, pan: 0.34 }),
    bass: bassTimbre({ level: 0.44, gate: 0.7, cutoff: 300, cutoffPeak: 3200, resonance: 4.5 }),
  },
  patterns: {
    lead: {
      aHead: `
        . . g4 . bb4 c5 . eb5 . . c5 . bb4 . g4 .
        a4 - - . . . c5 . a4 . f4 - . . . .
        . . g4 . bb4 c5 . eb5 . . f5 . eb5 . c5 .
        d5 - - . . . c5 . a4 . c5 - . . . .`,
      aTail: `
        . . g5 . f5 eb5 . c5 . . eb5 . f5 . g5 .
        a5 - - . . . g5 . f5 . c5 - . . . .
        . . g5 . eb5 . bb4 . g4 . bb4 . eb5 . g5 .
        f#5 g5 - - . . d5 . b4 - . . g4 . b4 d5`,
      aClose: `
        . . c5 . eb5 g5 . bb5 . . g5 . eb5 . c5 .
        a5 - - . . . c6 . a5 . f5 - . . . .
        g5 . g5 . f5 . eb5 . d5 . eb5 . f5 . d5 .
        d5 - - . b4 . d5 . g5 - - - . . . .`,
      glide: `
        bb5 - - - - - g5 - - - eb5 - - - g5 -
        a5 - - - - - f5 - - - c5 - - - f5 -
        g5 - - - - - d5 - - - bb4 - d5 - g5 -
        bb5 - - a5 - - g5 - - - - - . . d5 f5
        g5 - - - - - bb5 - - - g5 - - - eb5 -
        f5 - - - - - a5 - - - c6 - - - a5 -
        bb5 - - a5 - - g5 - - f5 - - d5 - - -
        d5 - - b4 - - d5 - - g5 - - b5 - - -`,
      prowl: `
        . . . . . . . . . . . . g4 bb4 c5 eb5
        f5 f#5 g5 . . . . . . . . . . . . .
        . . . . . . . . . . . . c5 eb5 f5 g5
        bb5 b5 c6 . . . . . . . . . . . . .`,
      turn: `
        g5 . eb5 . bb4 . eb5 . g5 . eb5 . bb5 . g5 .
        a5 . f5 . c5 . f5 . a5 . f5 . c6 . a5 .
        b5 - - g5 - - d5 - - b4 - - d5 - g5 -
        d5 - - - . . . . g4 . b4 . d5 . f5 .`,
    },
    harmony: {
      cm: '. . g4 . . eb4 g4 . . . g4 . . eb4 c5 .',
      f: '. . a4 . . f4 a4 . . . a4 . . f4 c5 .',
      eb: '. . g4 . . eb4 g4 . . . g4 . . eb4 bb4 .',
      g: '. . b4 . . g4 b4 . . . b4 . . g4 d5 .',
      ebArp: 'eb4 - g4 - bb4 - g4 - eb4 - g4 - bb4 - eb5 -',
      fArp: 'f4 - a4 - c5 - a4 - f4 - a4 - c5 - f5 -',
      gmArp: 'g4 - bb4 - d5 - bb4 - g4 - bb4 - d5 - g5 -',
      gArp: 'g4 - b4 - d5 - b4 - g4 - b4 - d5 - f5 -',
    },
    bass: {
      cm: 'c2 - . c2 . . bb1 c2 . . eb2 - f2 . g2 .',
      f: 'f2 - . f2 . . eb2 f2 . . a2 - c3 . a2 .',
      eb: 'eb2 - . eb2 . . d2 eb2 . . g2 - bb2 . g2 .',
      gm: 'g1 - . g1 . . f1 g1 . . bb1 - d2 . g2 .',
      g: 'g1 - . g1 . . f1 g1 . . b1 - d2 . g2 .',
    },
    drums: {
      creep: 'h . h g h . h . h g h . h . h g',
      open: 'kc . h g sh . h k h g kh . sh . h g',
      groove: 'kh . h g sh . h k h g kh . sh . h g',
      skip: 'kh . h g sh . h k h k h . sh g o .',
      lift: 'kc . h h sh . h k kh . h h sh . o .',
      glide: 'kh . h h sh . h k kh . h h sh . o .',
      sparse: 'k . . . s . . k . . k . s . . .',
      fill: 'kh . h g sh . h k s g s s t m l l',
    },
  },
  order: [
    { bars: 4, bass: 'cm f cm f', drums: 'creep creep groove skip' },
    {
      bars: 8,
      lead: 'aHead aTail',
      harmony: 'cm f cm f cm f eb g',
      bass: 'cm f cm f cm f eb g',
      drums: 'open skip groove skip groove skip groove fill',
    },
    {
      bars: 8,
      lead: 'aHead aClose',
      harmony: 'cm f cm f cm f eb g',
      bass: 'cm f cm f cm f eb g',
      drums: 'open skip groove skip groove skip groove fill',
    },
    {
      bars: 8,
      lead: 'glide',
      harmony: 'ebArp fArp gmArp gmArp ebArp fArp gmArp gArp',
      bass: 'eb f gm gm eb f gm g',
      drums: 'lift glide glide glide glide glide glide fill',
    },
    { bars: 4, lead: 'prowl', bass: 'cm cm f f', drums: 'sparse sparse sparse fill' },
    {
      bars: 4,
      lead: 'turn',
      harmony: 'ebArp fArp gArp gArp',
      bass: 'eb f g g',
      drums: 'lift glide glide fill',
    },
  ],
};
