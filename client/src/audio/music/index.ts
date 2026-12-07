import type { MusicPlayer } from '../types';
import { createPlayer, startIntervalTicker } from './player';

export function createMusicPlayer(context: AudioContext, output: AudioNode): MusicPlayer {
  return createPlayer(context, output, startIntervalTicker);
}
