import type { SoundBank } from '../synth';
import { createSeededRandom } from '../utils';
import { startAirLayer } from './air-layer';
import { connectEcho } from './echo';
import { startEventLayer } from './event-layer';
import { startHumLayer } from './hum-layer';
import type { BedDefinition, BedLayer, BedScope } from './types';

const PHASE_SEED = 0x7c3a1;
const FADE_TIME_CONSTANTS = 4;

export interface Bed {
  release(fadeSeconds: number): void;
}

export interface BedRequest {
  context: BaseAudioContext;
  bank: SoundBank;
  definition: BedDefinition;
  output: AudioNode;
  fadeSeconds: number;
}

function startLayer(scope: BedScope, layer: BedLayer): void {
  switch (layer.kind) {
    case 'air':
      startAirLayer(scope, layer);
      return;
    case 'hum':
      startHumLayer(scope, layer);
      return;
    case 'events':
      startEventLayer(scope, layer);
      return;
  }
}

export function startBed(request: BedRequest): Bed {
  const { context, definition } = request;
  const sources: AudioScheduledSourceNode[] = [];
  const layerBus = context.createGain();
  const level = context.createGain();
  const fadeIn = request.fadeSeconds / FADE_TIME_CONSTANTS;
  level.gain.value = 0;
  level.gain.setTargetAtTime(definition.level, context.currentTime, fadeIn);
  layerBus.connect(level);
  level.connect(request.output);
  const scope: BedScope = {
    context,
    bank: request.bank,
    output: layerBus,
    nextPhase: createSeededRandom(PHASE_SEED),
    track: (source) => sources.push(source),
  };
  for (const layer of definition.layers) {
    startLayer(scope, layer);
  }
  const echoNodes =
    definition.echo === null ? [] : connectEcho(context, definition.echo, layerBus, level);
  let released = false;

  const dispose = (): void => {
    for (const source of sources) {
      source.onended = null;
      source.disconnect();
    }
    for (const node of echoNodes) {
      node.disconnect();
    }
    layerBus.disconnect();
    level.disconnect();
  };

  return {
    release(fadeSeconds) {
      if (released) {
        return;
      }
      released = true;
      const now = context.currentTime;
      level.gain.setTargetAtTime(0, now, fadeSeconds / FADE_TIME_CONSTANTS);
      if (sources.length === 0) {
        dispose();
        return;
      }
      sources[0].onended = dispose;
      for (const source of sources) {
        source.stop(now + fadeSeconds);
      }
    },
  };
}
