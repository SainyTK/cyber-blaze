import type { SongData } from '../types';
import { bassTimbre, harmonyTimbre, leadTimbre } from '../voices';

export const victory: SongData = {
  tempo: 144,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  swing: 0,
  level: 1.08,
  drumLevel: 0.8,
  loopSection: null,
  scale: 'c d e f g a b',
  chromatic: '',
  timbres: {
    lead: leadTimbre({ duty: 0.25, level: 0.33, vibratoCents: 14 }),
    harmony: harmonyTimbre({ duty: 0.5 }),
    bass: bassTimbre(),
  },
  patterns: {
    lead: {
      fanfare: `
        g4 - - c5 - - e5 - g5 - - - e5 - g5 -
        a5 - - f5 - - a5 - b5 - - - d6 - b5 -
        c6 - - - - - - - - - - - - - . .`,
    },
    harmony: {
      fanfare: `
        e4 - - g4 - - c5 - e5 - - - c5 - e5 -
        f5 - - c5 - - f5 - g5 - - - b5 - g5 -
        e5 g5 c6 g5 e5 g5 c6 g5 e5 g5 c6 g5 e5 - - -`,
    },
    bass: {
      fanfare: `
        c2 - - c2 - - c2 - c3 - - - c2 - c2 -
        f2 - - f2 - - f2 - g2 - - - g2 - g2 -
        c2 - - - - - - - - - - - . . . .`,
    },
    drums: {
      fanfare: `
        kc . . k . . s . k . h . s . s s
        k . . k . . s . k . t t m m l l
        kc . . . . . . . . . . . . . . .`,
    },
  },
  order: [{ bars: 3, lead: 'fanfare', harmony: 'fanfare', bass: 'fanfare', drums: 'fanfare' }],
};
