import { SFX_PRIORITY_RANK, SFX_REGISTRY } from '../sfx';
import { soundBankFor } from '../synth';
import type { SfxId, SfxOptions } from '../types';
import { startVoice, type Voice } from './voice';

const MAX_VOICES = 32;
const MAX_VOICES_PER_ID = 4;
const COLLAPSE_WINDOW_SECONDS = 0.03;
const COLLAPSE_GAIN_STEP = 0.12;
const COLLAPSE_GAIN_LIMIT = 1.6;
const STEAL_FADE_SECONDS = 0.012;
const EXPIRY_GRACE_SECONDS = 0.25;

interface RecentStart {
  voice: Voice;
  requests: number;
}

export interface VoicePool {
  readonly activeCount: number;
  play(id: SfxId, options: SfxOptions): void;
}

function removeFrom(voices: Voice[], voice: Voice): void {
  const index = voices.indexOf(voice);
  if (index >= 0) {
    voices.splice(index, 1);
  }
}

export function createVoicePool(context: BaseAudioContext, output: AudioNode): VoicePool {
  const bank = soundBankFor(context);
  const active: Voice[] = [];
  const fading: Voice[] = [];
  const recent = new Map<SfxId, RecentStart>();

  const forget = (voice: Voice): void => {
    removeFrom(active, voice);
    removeFrom(fading, voice);
    if (recent.get(voice.id)?.voice === voice) {
      recent.delete(voice.id);
    }
  };

  const steal = (voice: Voice): void => {
    removeFrom(active, voice);
    fading.push(voice);
    voice.stop(STEAL_FADE_SECONDS);
  };

  const releaseExpired = (now: number): void => {
    for (const voice of [...active, ...fading]) {
      if (now > voice.endTime + EXPIRY_GRACE_SECONDS) {
        voice.release();
      }
    }
  };

  const collapse = (id: SfxId, now: number): boolean => {
    const last = recent.get(id);
    if (last === undefined || !active.includes(last.voice)) {
      return false;
    }
    if (now - last.voice.startTime >= COLLAPSE_WINDOW_SECONDS) {
      return false;
    }
    last.requests += 1;
    const boost = 1 + COLLAPSE_GAIN_STEP * (last.requests - 1);
    last.voice.boost(Math.min(COLLAPSE_GAIN_LIMIT, boost));
    return true;
  };

  const oldestOf = (matches: (voice: Voice) => boolean): Voice | null => {
    let oldest: Voice | null = null;
    for (const voice of active) {
      if (matches(voice) && (oldest === null || voice.startTime < oldest.startTime)) {
        oldest = voice;
      }
    }
    return oldest;
  };

  const makeRoom = (id: SfxId, rank: number): boolean => {
    const sameId = active.filter((voice) => voice.id === id);
    if (sameId.length >= MAX_VOICES_PER_ID) {
      steal(sameId[0]);
    }
    if (active.length < MAX_VOICES) {
      return true;
    }
    let lowestRank = rank;
    for (const voice of active) {
      lowestRank = Math.min(lowestRank, voice.rank);
    }
    const victim = oldestOf((voice) => voice.rank === lowestRank);
    if (victim === null) {
      return false;
    }
    steal(victim);
    return true;
  };

  return {
    get activeCount() {
      return active.length;
    },
    play(id, options) {
      const definition = SFX_REGISTRY[id];
      if (definition === undefined) {
        return;
      }
      const now = context.currentTime;
      releaseExpired(now);
      if (collapse(id, now)) {
        return;
      }
      if (!makeRoom(id, SFX_PRIORITY_RANK[definition.priority])) {
        return;
      }
      const voice = startVoice({ context, bank, output, id, definition, options, onEnded: forget });
      if (voice.ended) {
        return;
      }
      active.push(voice);
      recent.set(id, { voice, requests: 1 });
    },
  };
}
