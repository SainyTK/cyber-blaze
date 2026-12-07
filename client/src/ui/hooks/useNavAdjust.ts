import type { RefObject } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { type AdjustHandler, registerAdjust } from '../navigation';

export function useNavAdjust<T extends HTMLElement>(onAdjust: AdjustHandler): RefObject<T | null> {
  const target = useRef<T>(null);
  const latest = useRef(onAdjust);
  latest.current = onAdjust;
  useEffect(() => {
    const element = target.current;
    if (!element) {
      return;
    }
    return registerAdjust(element, (step) => {
      latest.current(step);
    });
  }, []);
  return target;
}
