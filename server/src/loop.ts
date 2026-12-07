import { TICK_RATE } from '@shared/constants';

const TICK_MS = 1000 / TICK_RATE;
const MAX_CATCH_UP_TICKS = 6;

export function startFixedLoop(step: () => void): () => void {
  let previous = performance.now();
  let accumulated = 0;
  const timer = setInterval(() => {
    const now = performance.now();
    accumulated += now - previous;
    previous = now;
    let steps = 0;
    while (accumulated >= TICK_MS && steps < MAX_CATCH_UP_TICKS) {
      step();
      accumulated -= TICK_MS;
      steps += 1;
    }
    if (accumulated > TICK_MS * MAX_CATCH_UP_TICKS) {
      accumulated = 0;
    }
  }, 2);
  return () => clearInterval(timer);
}
