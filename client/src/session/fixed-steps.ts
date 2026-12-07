import { TICK_RATE } from '@shared/constants';
import { MAX_CATCH_UP_TICKS } from './constants';

const TICK_MS = 1000 / TICK_RATE;

export class FixedSteps {
  private previous: number;
  private accumulated = 0;

  constructor(now: number) {
    this.previous = now;
  }

  due(now: number): number {
    this.accumulated += now - this.previous;
    this.previous = now;
    const steps = Math.min(MAX_CATCH_UP_TICKS, Math.floor(this.accumulated / TICK_MS));
    this.accumulated -= steps * TICK_MS;
    if (this.accumulated > TICK_MS * MAX_CATCH_UP_TICKS) {
      this.accumulated = 0;
    }
    return steps;
  }
}
