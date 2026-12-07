import type { SongData } from '../types';
import { bassTimbre, harmonyTimbre, leadTimbre } from '../voices';

export const gameOver: SongData = {
  tempo: 120,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  swing: 0,
  level: 1,
  drumLevel: 0.7,
  loopSection: null,
  scale: 'a b c d e f g',
  chromatic: 'g#',
  timbres: {
    lead: leadTimbre({ duty: 0.5, level: 0.24, vibratoCents: 16, vibratoHz: 4.6, echo: 0.42 }),
    harmony: harmonyTimbre({ duty: 0.25, level: 0.22, gate: 0.9 }),
    bass: bassTimbre({ gate: 0.95 }),
  },
  patterns: {
    lead: {
      fall: `
        e5 - - c5 - - a4 - d5 - - b4 - - g#4 -
        a4 - - - - - - - - - - - - - . .`,
    },
    harmony: {
      fall: `
        c5 - - a4 - - e4 - b4 - - g#4 - - e4 -
        e4 - - - c4 - - - a3 - - - - - . .`,
    },
    bass: {
      fall: `
        a2 - - - - - - - e2 - - - - - - -
        a1 - - - - - - - - - - - - - . .`,
    },
    drums: {
      fall: `
        k . . . . . . . k . . . . . l l
        kl . . . . . . . . . . . . . . .`,
    },
  },
  order: [{ bars: 2, lead: 'fall', harmony: 'fall', bass: 'fall', drums: 'fall' }],
};
