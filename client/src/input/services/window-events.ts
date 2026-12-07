export interface WindowEventHandlers {
  keyDown(event: KeyboardEvent): void;
  keyUp(event: KeyboardEvent): void;
  release(): void;
  gesture(): void;
  gamepadChange(): void;
}

export function listenToWindow(handlers: WindowEventHandlers): () => void {
  const controller = new AbortController();
  const options: AddEventListenerOptions = { capture: true, signal: controller.signal };
  window.addEventListener('keydown', (event) => handlers.keyDown(event), options);
  window.addEventListener('keyup', (event) => handlers.keyUp(event), options);
  window.addEventListener(
    'blur',
    (event) => {
      if (event.target === window) {
        handlers.release();
      }
    },
    options,
  );
  window.addEventListener('pagehide', () => handlers.release(), options);
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) {
        handlers.release();
      }
    },
    options,
  );
  window.addEventListener('gamepadconnected', () => handlers.gamepadChange(), options);
  window.addEventListener('gamepaddisconnected', () => handlers.gamepadChange(), options);
  window.addEventListener('mousedown', () => handlers.gesture(), options);
  window.addEventListener('touchend', () => handlers.gesture(), options);
  window.addEventListener('click', () => handlers.gesture(), options);
  return () => controller.abort();
}
