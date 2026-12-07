import type { RefObject } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { type NavLayerHandlers, registerLayer } from '../navigation';

export function useNavLayer<T extends HTMLElement>(
  handlers: NavLayerHandlers = {},
): RefObject<T | null> {
  const layer = useRef<T>(null);
  const latest = useRef(handlers);
  latest.current = handlers;
  useEffect(() => {
    const element = layer.current;
    if (!element) {
      return;
    }
    return registerLayer(element, {
      onBack: (cursor) => {
        latest.current.onBack?.(cursor);
      },
      onIntent: (entry) => latest.current.onIntent?.(entry) ?? false,
    });
  }, []);
  return layer;
}
