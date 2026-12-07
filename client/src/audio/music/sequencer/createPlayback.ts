import { LATE_TOLERANCE_SECONDS } from '../constants';
import type { CompiledSong, SongSinks } from '../types';

export interface Playback {
  readonly endTime: number | null;
  schedule(now: number, horizon: number): void;
}

export function createPlayback(song: CompiledSong, sinks: SongSinks, startTime: number): Playback {
  const loopSteps = song.loopStartStep === null ? 0 : song.totalSteps - song.loopStartStep;
  const loops = loopSteps > 0 && song.loopEventIndex < song.events.length;
  let cursor = 0;
  let pass = 0;

  const stepTime = (step: number): number => {
    const swung = step % 2 === 1 ? song.swing : 0;
    return startTime + (step + swung) * song.stepSeconds;
  };

  const seekNextEvent = (): boolean => {
    if (cursor < song.events.length) {
      return true;
    }
    if (!loops) {
      return false;
    }
    cursor = song.loopEventIndex;
    pass += 1;
    return true;
  };

  return {
    endTime: loops ? null : startTime + song.totalSteps * song.stepSeconds,
    schedule(now, horizon) {
      while (seekNextEvent()) {
        const event = song.events[cursor];
        const step = event.step + pass * loopSteps;
        const time = stepTime(step);
        if (time >= horizon) {
          return;
        }
        cursor += 1;
        if (time < now - LATE_TOLERANCE_SECONDS) {
          continue;
        }
        if (event.kind === 'tone') {
          sinks.tone(event.channel, event.midi, time, stepTime(step + event.length) - time);
        } else {
          sinks.drum(event.drum, event.velocity, time);
        }
      }
    },
  };
}
