import type { DrumId } from '../../types';
import { type BurstShape, playNoiseBurst, playToneSweep, type SweepShape } from './bursts';

const GHOST_VELOCITY = 0.4;
const CHOKE_TIME_CONSTANT = 0.006;
const HAT_PAN = 0.22;

const KICK_BODY: SweepShape = {
  wave: 'sine',
  startHz: 185,
  endHz: 46,
  sweep: 0.03,
  peak: 1,
  hold: 0.035,
  decay: 0.055,
};
const KICK_CLICK: BurstShape = { peak: 0.4, hold: 0.002, decay: 0.005 };
const SNARE_NOISE: BurstShape = { peak: 0.95, hold: 0.012, decay: 0.045 };
const SNARE_TONE: SweepShape = {
  wave: 'triangle',
  startHz: 250,
  endHz: 175,
  sweep: 0.02,
  peak: 0.55,
  hold: 0.006,
  decay: 0.03,
};
const CLOSED_HAT: BurstShape = { peak: 0.34, hold: 0.004, decay: 0.013 };
const OPEN_HAT: BurstShape = { peak: 0.3, hold: 0.03, decay: 0.065 };
const CRASH: BurstShape = { peak: 0.5, hold: 0.06, decay: 0.28 };
const TOM_CLICK: BurstShape = { peak: 0.22, hold: 0.002, decay: 0.006 };
const TOM_START_HZ: Record<'tomHigh' | 'tomMid' | 'tomLow', number> = {
  tomHigh: 255,
  tomMid: 185,
  tomLow: 130,
};

export interface DrumKit {
  hit(drum: DrumId, velocity: number, time: number): void;
  dispose(): void;
}

function createFilter(context: BaseAudioContext, type: BiquadFilterType, hz: number, q: number) {
  const filter = context.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = hz;
  filter.Q.value = q;
  return filter;
}

export function createDrumKit(
  context: BaseAudioContext,
  destination: AudioNode,
  noise: AudioBuffer,
  level: number,
): DrumKit {
  const bus = context.createGain();
  const hatPanner = context.createStereoPanner();
  const hatFilter = createFilter(context, 'highpass', 7600, 0.7);
  const snareFilter = createFilter(context, 'bandpass', 2300, 0.55);
  const crashFilter = createFilter(context, 'highpass', 4800, 0.5);
  const clickFilter = createFilter(context, 'highpass', 1800, 0.7);
  let ringingHat: GainNode | null = null;

  bus.gain.value = level;
  hatPanner.pan.value = HAT_PAN;
  bus.connect(destination);
  hatPanner.connect(bus);
  hatFilter.connect(hatPanner);
  crashFilter.connect(hatPanner);
  snareFilter.connect(bus);
  clickFilter.connect(bus);

  const chokeHat = (time: number) => {
    if (ringingHat !== null) {
      ringingHat.gain.setTargetAtTime(0, time, CHOKE_TIME_CONSTANT);
      ringingHat = null;
    }
  };

  const playSnare = (time: number, velocity: number) => {
    playNoiseBurst(context, noise, snareFilter, time, SNARE_NOISE, velocity);
    playToneSweep(context, bus, time, SNARE_TONE, velocity);
  };

  const playTom = (time: number, velocity: number, startHz: number) => {
    const body: SweepShape = {
      ...KICK_BODY,
      startHz,
      endHz: startHz * 0.62,
      sweep: 0.06,
      peak: 0.85,
    };
    playToneSweep(context, bus, time, { ...body, hold: 0.04, decay: 0.07 }, velocity);
    playNoiseBurst(context, noise, clickFilter, time, TOM_CLICK, velocity);
  };

  return {
    hit(drum, velocity, time) {
      if (drum === 'kick') {
        playToneSweep(context, bus, time, KICK_BODY, velocity);
        playNoiseBurst(context, noise, clickFilter, time, KICK_CLICK, velocity);
      } else if (drum === 'snare') {
        playSnare(time, velocity);
      } else if (drum === 'ghostSnare') {
        playSnare(time, velocity * GHOST_VELOCITY);
      } else if (drum === 'closedHat') {
        chokeHat(time);
        playNoiseBurst(context, noise, hatFilter, time, CLOSED_HAT, velocity);
      } else if (drum === 'openHat') {
        chokeHat(time);
        ringingHat = playNoiseBurst(context, noise, hatFilter, time, OPEN_HAT, velocity);
      } else if (drum === 'crash') {
        playNoiseBurst(context, noise, crashFilter, time, CRASH, velocity);
      } else {
        playTom(time, velocity, TOM_START_HZ[drum]);
      }
    },
    dispose() {
      for (const node of [bus, hatPanner, hatFilter, snareFilter, crashFilter, clickFilter]) {
        node.disconnect();
      }
    },
  };
}
