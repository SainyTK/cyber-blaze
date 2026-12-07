import type { AdjustHandler, NavLayerHandlers } from './types';

const layerHandlers = new WeakMap<Element, NavLayerHandlers>();
const adjustHandlers = new WeakMap<Element, AdjustHandler>();

export function registerLayer(element: Element, handlers: NavLayerHandlers): () => void {
  layerHandlers.set(element, handlers);
  return () => {
    layerHandlers.delete(element);
  };
}

export function registerAdjust(element: Element, handler: AdjustHandler): () => void {
  adjustHandlers.set(element, handler);
  return () => {
    adjustHandlers.delete(element);
  };
}

export function layerHandlersOf(element: Element): NavLayerHandlers | undefined {
  return layerHandlers.get(element);
}

export function adjustHandlerOf(element: Element): AdjustHandler | undefined {
  return adjustHandlers.get(element);
}
