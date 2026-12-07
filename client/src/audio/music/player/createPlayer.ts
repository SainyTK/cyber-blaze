import type { MusicId, MusicPlayer } from '../../types';
import {
  LOOKAHEAD_SECONDS,
  MAX_LOOKAHEAD_SECONDS,
  MAX_SESSIONS,
  MIN_FADE_SECONDS,
  START_DELAY_SECONDS,
} from '../constants';
import { compileSong } from '../sequencer';
import { songs } from '../tracks';
import type { CompiledSong, StartTicker, Tick } from '../types';
import { createNoiseBuffer } from '../voices';
import { guarded } from './guarded';
import { createMasterBus } from './masterBus';
import { createTrackSession, type TrackSession } from './trackSession';

const TICK_MARGIN_SECONDS = 0.05;

export function createPlayer(
  context: BaseAudioContext,
  output: AudioNode,
  startTicker: StartTicker,
): MusicPlayer {
  const master = createMasterBus(context, output);
  const noise = createNoiseBuffer(context);
  const compiledSongs = new Map<MusicId, CompiledSong>();
  const sessions: TrackSession[] = [];
  let requested: MusicId | null = null;
  let current: TrackSession | null = null;
  let stopTicker: (() => void) | null = null;
  let lastTickTime = context.currentTime;
  let disposed = false;

  const compiledSong = (id: MusicId): CompiledSong => {
    const cached = compiledSongs.get(id);
    if (cached !== undefined) {
      return cached;
    }
    const compiled = compileSong(songs[id]);
    compiledSongs.set(id, compiled);
    return compiled;
  };

  const haltTicker = () => {
    if (stopTicker !== null) {
      stopTicker();
      stopTicker = null;
    }
  };

  const retire = (session: TrackSession) => {
    const index = sessions.indexOf(session);
    if (index !== -1) {
      sessions.splice(index, 1);
    }
    current = session === current ? null : current;
    session.dispose();
  };

  const advance = (expectedGapSeconds: number) => {
    const now = context.currentTime;
    const gap = Math.max(now - lastTickTime, expectedGapSeconds);
    const lookahead = Math.max(gap * 2 + TICK_MARGIN_SECONDS, LOOKAHEAD_SECONDS);
    const horizon = now + Math.min(lookahead, MAX_LOOKAHEAD_SECONDS);
    lastTickTime = now;
    for (const session of [...sessions]) {
      if (session.phase(now) === 'finished') {
        retire(session);
      } else {
        session.schedule(now, horizon);
      }
    }
    if (sessions.length === 0) {
      haltTicker();
    }
  };

  const tick: Tick = (expectedGapSeconds) => guarded(() => advance(expectedGapSeconds));

  const release = (session: TrackSession, now: number, fade: number) => {
    if (session.phase(now) === 'pending') {
      retire(session);
    } else {
      session.fadeOut(now, fade);
    }
  };

  const change = (id: MusicId | null, fadeSeconds: number) => {
    if (disposed || id === requested) {
      return;
    }
    requested = id;
    const now = context.currentTime;
    const fade = Math.max(Number.isFinite(fadeSeconds) ? fadeSeconds : 0, MIN_FADE_SECONDS);
    if (current !== null) {
      release(current, now, fade);
      current = null;
    }
    if (id === null) {
      return;
    }
    while (sessions.length >= MAX_SESSIONS) {
      retire(sessions[0]);
    }
    const song = songs[id];
    const crossfades = sessions.some((session) => session.phase(now) === 'sounding');
    current = createTrackSession({
      context,
      destination: master.input,
      noise,
      song,
      compiled: compiledSong(id),
      startTime: now + START_DELAY_SECONDS,
      fadeInSeconds: crossfades && song.loopSection !== null ? fade : 0,
    });
    sessions.push(current);
    lastTickTime = now;
    current.schedule(now, now + LOOKAHEAD_SECONDS);
    stopTicker = stopTicker ?? startTicker(tick);
  };

  return {
    play(id, fadeSeconds) {
      guarded(() => change(id, fadeSeconds));
    },
    setDucked(ducked) {
      guarded(() => {
        if (!disposed) {
          master.setDucked(ducked, context.currentTime);
        }
      });
    },
    dispose() {
      guarded(() => {
        disposed = true;
        haltTicker();
        for (const session of [...sessions]) {
          retire(session);
        }
        master.dispose();
      });
    },
  };
}
