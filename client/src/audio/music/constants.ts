import type { ToneChannel } from './types';

export const TONE_CHANNELS: readonly ToneChannel[] = ['lead', 'harmony', 'bass'];

export const TICK_MILLISECONDS = 25;
export const HIDDEN_TICK_GAP_SECONDS = 1;
export const LOOKAHEAD_SECONDS = 0.15;
export const MAX_LOOKAHEAD_SECONDS = 2.5;
export const LATE_TOLERANCE_SECONDS = 0.01;
export const START_DELAY_SECONDS = 0.06;
export const MIN_FADE_SECONDS = 0.02;
export const FADE_TAIL_SECONDS = 0.1;
export const JINGLE_TAIL_SECONDS = 2;
export const MAX_SESSIONS = 4;

export const DUCK_GAIN = 0.316;
export const DUCK_TIME_CONSTANT = 0.09;

export const ECHO_STEPS = 3;
export const ECHO_FEEDBACK = 0.32;
export const ECHO_DAMPING_HZ = 2600;
