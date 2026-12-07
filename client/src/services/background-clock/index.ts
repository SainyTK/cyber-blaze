export interface BackgroundClock {
  stop(): void;
}

export function startBackgroundClock(pulse: () => void): BackgroundClock {
  const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = () => pulse();
  return {
    stop() {
      worker.terminate();
    },
  };
}
