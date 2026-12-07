import type { SongData } from '../types';
import { bassTimbre, harmonyTimbre, leadTimbre } from '../voices';

export const rank: SongData = {
  tempo: 132,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  swing: 0,
  level: 1.2,
  drumLevel: 0.74,
  loopSection: null,
  scale: 'g a b c d e f#',
  chromatic: '',
  timbres: {
    lead: leadTimbre({ duty: 0.25, vibratoCents: 12, echo: 0.3 }),
    harmony: harmonyTimbre({ duty: 0.125, level: 0.2, gate: 0.7 }),
    bass: bassTimbre(),
  },
  patterns: {
    lead: {
      tally: `
        d5 - - g5 - - b5 - a5 - g5 - d5 - b4 -
        c5 - - e5 - - g5 - a5 - - - f#5 - - -
        g5 - - - - - - - - - - - . . . .`,
    },
    harmony: {
      tally: `
        b4 d5 g5 d5 b4 d5 g5 d5 b4 d5 g5 d5 b4 d5 g5 d5
        c5 e5 g5 e5 c5 e5 g5 e5 d5 f#5 a5 f#5 d5 f#5 a5 f#5
        b4 d5 g5 b5 g5 d5 b4 - - - - - . . . .`,
    },
    bass: {
      tally: `
        g2 - - g2 - - g2 - g2 - - - d3 - - -
        c2 - - c2 - - c2 - d2 - - d2 - - d2 -
        g1 - - - - - - - - - - - . . . .`,
    },
    drums: {
      tally: `
        kc . h . s . h k k . h . s . h .
        k . h . s . h k k . s . s s t l
        kc . . . . . . . . . . . . . . .`,
    },
  },
  order: [{ bars: 3, lead: 'tally', harmony: 'tally', bass: 'tally', drums: 'tally' }],
};
