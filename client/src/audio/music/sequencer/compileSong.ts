import { TONE_CHANNELS } from '../constants';
import type {
  CompiledSong,
  DrumEvent,
  PatternBook,
  SongData,
  ToneChannel,
  ToneEvent,
} from '../types';
import {
  drumTokenToHits,
  expandPatternNames,
  HOLD_TOKEN,
  noteTokenToMidi,
  REST_TOKEN,
  tokenizePattern,
} from './notation';

function sectionTokens(book: PatternBook, names: string | undefined, steps: number): string[] {
  const sequence: string[] = [];
  for (const name of expandPatternNames(names ?? '')) {
    sequence.push(...tokenizePattern(book[name] ?? ''));
  }
  const tokens: string[] = [];
  for (let step = 0; step < steps; step += 1) {
    tokens.push(sequence.length === 0 ? REST_TOKEN : sequence[step % sequence.length]);
  }
  return tokens;
}

function toneEvents(channel: ToneChannel, tokens: string[]): ToneEvent[] {
  const events: ToneEvent[] = [];
  let sounding: ToneEvent | null = null;
  tokens.forEach((token, step) => {
    if (token === HOLD_TOKEN) {
      if (sounding !== null) {
        sounding.length += 1;
      }
      return;
    }
    const midi = noteTokenToMidi(token);
    if (midi === null) {
      sounding = null;
      return;
    }
    sounding = { kind: 'tone', channel, step, length: 1, midi };
    events.push(sounding);
  });
  return events;
}

function drumEvents(tokens: string[]): DrumEvent[] {
  const events: DrumEvent[] = [];
  tokens.forEach((token, step) => {
    for (const hit of drumTokenToHits(token)) {
      events.push({ kind: 'drum', step, drum: hit.drum, velocity: hit.velocity });
    }
  });
  return events;
}

export function compileSong(song: SongData): CompiledSong {
  const stepsPerBar = song.stepsPerBeat * song.beatsPerBar;
  const toneTokens: Record<ToneChannel, string[]> = { lead: [], harmony: [], bass: [] };
  const drumTokens: string[] = [];
  let totalSteps = 0;
  let loopStartStep: number | null = null;
  song.order.forEach((section, index) => {
    const steps = section.bars * stepsPerBar;
    if (index === song.loopSection) {
      loopStartStep = totalSteps;
    }
    for (const channel of TONE_CHANNELS) {
      toneTokens[channel].push(...sectionTokens(song.patterns[channel], section[channel], steps));
    }
    drumTokens.push(...sectionTokens(song.patterns.drums, section.drums, steps));
    totalSteps += steps;
  });
  const events = [
    ...TONE_CHANNELS.flatMap((channel) => toneEvents(channel, toneTokens[channel])),
    ...drumEvents(drumTokens),
  ].sort((first, second) => first.step - second.step);
  const loopStep = loopStartStep ?? totalSteps;
  const firstLoopEvent = events.findIndex((event) => event.step >= loopStep);
  return {
    stepSeconds: 60 / song.tempo / song.stepsPerBeat,
    stepsPerBar,
    totalSteps,
    loopStartStep,
    loopEventIndex: firstLoopEvent === -1 ? events.length : firstLoopEvent,
    swing: song.swing,
    events,
  };
}
