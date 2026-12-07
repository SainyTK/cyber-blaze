import { HIDDEN_TICK_GAP_SECONDS, TICK_MILLISECONDS } from '../constants';
import type { StartTicker } from '../types';

function expectedGapSeconds(): number {
  return typeof document !== 'undefined' && document.hidden ? HIDDEN_TICK_GAP_SECONDS : 0;
}

export const startIntervalTicker: StartTicker = (tick) => {
  const run = () => tick(expectedGapSeconds());
  const interval = setInterval(run, TICK_MILLISECONDS);
  if (typeof document === 'undefined') {
    return () => clearInterval(interval);
  }
  document.addEventListener('visibilitychange', run);
  return () => {
    clearInterval(interval);
    document.removeEventListener('visibilitychange', run);
  };
};
