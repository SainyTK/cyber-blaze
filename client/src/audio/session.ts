import { createAmbiencePlayer } from './ambience';
import { createChargeVoices } from './charge';
import { createMixGraph } from './mix';
import { createMusicPlayer } from './music';
import type {
  AmbienceId,
  AudioVolumes,
  ChargeElement,
  MusicId,
  MusicPlayer,
  SfxId,
  SfxOptions,
} from './types';
import { createVoicePool } from './voices';

export interface AudioSession {
  setVolumes(volumes: AudioVolumes): void;
  playSfx(id: SfxId, options: SfxOptions): void;
  setCharge(slot: number, progress: number, element: ChargeElement): void;
  playMusic(id: MusicId | null, fadeSeconds: number): void;
  setMusicDucked(ducked: boolean): void;
  setAmbience(id: AmbienceId | null): void;
  suspend(): void;
  resume(): void;
}

const SILENT_MUSIC_PLAYER: MusicPlayer = {
  play: () => undefined,
  setDucked: () => undefined,
  dispose: () => undefined,
};

function openMusicPlayer(context: AudioContext, output: AudioNode): MusicPlayer {
  try {
    return createMusicPlayer(context, output);
  } catch {
    return SILENT_MUSIC_PLAYER;
  }
}

export function createAudioSession(context: AudioContext, volumes: AudioVolumes): AudioSession {
  const mix = createMixGraph(context, volumes);
  const voices = createVoicePool(context, mix.sfxInput);
  const charge = createChargeVoices(context, mix.sfxInput);
  const ambience = createAmbiencePlayer(context, mix.ambienceInput);
  const music = openMusicPlayer(context, mix.musicInput);
  let paused = false;

  return {
    setVolumes: (next) => mix.setVolumes(next),
    playSfx(id, options) {
      if (paused) {
        return;
      }
      voices.play(id, options);
    },
    setCharge: (slot, progress, element) => charge.set(slot, progress, element),
    playMusic: (id, fadeSeconds) => music.play(id, fadeSeconds),
    setMusicDucked: (ducked) => music.setDucked(ducked),
    setAmbience: (id) => ambience.set(id),
    suspend() {
      paused = true;
      context.suspend().catch(() => undefined);
    },
    resume() {
      paused = false;
      context.resume().catch(() => undefined);
    },
  };
}
