import { type AudioSession, createAudioSession } from './session';
import type { AmbienceId, AudioEngine, AudioVolumes, MusicId } from './types';

const DEFAULT_MUSIC_FADE_SECONDS = 0.5;

interface RequestedState {
  volumes: AudioVolumes;
  music: MusicId | null;
  musicFadeSeconds: number;
  musicDucked: boolean;
  ambience: AmbienceId | null;
}

type AudioContextConstructor = new (options?: AudioContextOptions) => AudioContext;

function findAudioContextConstructor(): AudioContextConstructor | null {
  const scope = globalThis as {
    AudioContext?: AudioContextConstructor;
    webkitAudioContext?: AudioContextConstructor;
  };
  return scope.AudioContext ?? scope.webkitAudioContext ?? null;
}

function attempt(action: () => void): void {
  try {
    action();
  } catch {
    return;
  }
}

function fadeOrDefault(fadeSeconds: number | undefined): number {
  if (fadeSeconds === undefined || !Number.isFinite(fadeSeconds) || fadeSeconds < 0) {
    return DEFAULT_MUSIC_FADE_SECONDS;
  }
  return fadeSeconds;
}

function openSession(requested: RequestedState): AudioSession | null {
  const Constructor = findAudioContextConstructor();
  if (Constructor === null) {
    return null;
  }
  const context = new Constructor({ latencyHint: 'interactive' });
  let session: AudioSession;
  try {
    session = createAudioSession(context, requested.volumes);
  } catch {
    context.close().catch(() => undefined);
    return null;
  }
  attempt(() => session.setMusicDucked(requested.musicDucked));
  attempt(() => session.playMusic(requested.music, requested.musicFadeSeconds));
  attempt(() => session.setAmbience(requested.ambience));
  return session;
}

export function createAudioEngine(): AudioEngine {
  let session: AudioSession | null = null;
  const requested: RequestedState = {
    volumes: { master: 1, music: 1, sfx: 1 },
    music: null,
    musicFadeSeconds: DEFAULT_MUSIC_FADE_SECONDS,
    musicDucked: false,
    ambience: null,
  };

  return {
    get unlocked() {
      return session !== null;
    },
    unlock() {
      attempt(() => {
        session ??= openSession(requested);
        session?.resume();
      });
    },
    setVolumes(volumes) {
      attempt(() => {
        requested.volumes = { master: volumes.master, music: volumes.music, sfx: volumes.sfx };
        session?.setVolumes(requested.volumes);
      });
    },
    playSfx(id, options) {
      attempt(() => session?.playSfx(id, options ?? {}));
    },
    setCharge(slot, progress, element) {
      attempt(() => session?.setCharge(slot, progress, element));
    },
    playMusic(id, fadeSeconds) {
      attempt(() => {
        requested.music = id;
        requested.musicFadeSeconds = fadeOrDefault(fadeSeconds);
        session?.playMusic(requested.music, requested.musicFadeSeconds);
      });
    },
    setAmbience(id) {
      attempt(() => {
        requested.ambience = id;
        session?.setAmbience(id);
      });
    },
    setMusicDucked(ducked) {
      attempt(() => {
        requested.musicDucked = ducked;
        session?.setMusicDucked(ducked);
      });
    },
    suspend() {
      attempt(() => session?.suspend());
    },
    resume() {
      attempt(() => session?.resume());
    },
  };
}
