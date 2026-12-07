import { ECHO_STEPS, FADE_TAIL_SECONDS, JINGLE_TAIL_SECONDS } from '../constants';
import { createPlayback } from '../sequencer';
import type { CompiledSong, SongData, ToneChannel } from '../types';
import { createDrumKit, createEcho, createToneVoice, type ToneVoice } from '../voices';

export type SessionPhase = 'pending' | 'sounding' | 'tail' | 'finished';

export interface TrackSession {
  phase(now: number): SessionPhase;
  schedule(now: number, horizon: number): void;
  fadeOut(now: number, seconds: number): void;
  dispose(): void;
}

export interface TrackSessionOptions {
  context: BaseAudioContext;
  destination: AudioNode;
  noise: AudioBuffer;
  song: SongData;
  compiled: CompiledSong;
  startTime: number;
  fadeInSeconds: number;
}

export function createTrackSession(options: TrackSessionOptions): TrackSession {
  const { context, song, compiled, startTime, fadeInSeconds } = options;
  const trim = context.createGain();
  const fader = context.createGain();
  const echo = createEcho(context, trim, compiled.stepSeconds * ECHO_STEPS);
  const voices: Record<ToneChannel, ToneVoice> = {
    lead: createToneVoice(context, trim, echo.input, song.timbres.lead),
    harmony: createToneVoice(context, trim, echo.input, song.timbres.harmony),
    bass: createToneVoice(context, trim, echo.input, song.timbres.bass),
  };
  const drums = createDrumKit(context, trim, options.noise, song.drumLevel);
  const playback = createPlayback(
    compiled,
    {
      tone: (channel, midi, time, duration) => voices[channel].play(midi, time, duration),
      drum: (drum, velocity, time) => drums.hit(drum, velocity, time),
    },
    startTime,
  );
  let endTime = playback.endTime === null ? null : playback.endTime + JINGLE_TAIL_SECONDS;
  let fadingOut = false;

  trim.gain.value = song.level;
  trim.connect(fader);
  fader.connect(options.destination);
  if (fadeInSeconds > 0) {
    fader.gain.value = 0;
    fader.gain.setValueAtTime(0, startTime);
    fader.gain.linearRampToValueAtTime(1, startTime + fadeInSeconds);
  }

  const levelAt = (now: number): number => {
    if (fadeInSeconds <= 0) {
      return 1;
    }
    return Math.min(Math.max((now - startTime) / fadeInSeconds, 0), 1);
  };

  return {
    phase(now) {
      if (endTime !== null && now >= endTime) {
        return 'finished';
      }
      if (now < startTime) {
        return 'pending';
      }
      return playback.endTime !== null && now >= playback.endTime ? 'tail' : 'sounding';
    },
    schedule(now, horizon) {
      playback.schedule(now, endTime === null ? horizon : Math.min(horizon, endTime));
    },
    fadeOut(now, seconds) {
      if (fadingOut) {
        return;
      }
      fadingOut = true;
      const fadeEnd = now + seconds;
      fader.gain.cancelScheduledValues(now);
      fader.gain.setValueAtTime(levelAt(now), now);
      fader.gain.linearRampToValueAtTime(0, fadeEnd);
      endTime = Math.min(endTime ?? fadeEnd + FADE_TAIL_SECONDS, fadeEnd + FADE_TAIL_SECONDS);
    },
    dispose() {
      voices.lead.dispose();
      voices.harmony.dispose();
      voices.bass.dispose();
      drums.dispose();
      echo.dispose();
      trim.disconnect();
      fader.disconnect();
    },
  };
}
