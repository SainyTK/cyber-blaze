import { useEffect, useRef } from 'preact/hooks';

export function useAnimationFrame(onFrame: () => void): void {
  const latest = useRef(onFrame);
  latest.current = onFrame;
  useEffect(() => {
    let handle = 0;
    const step = () => {
      latest.current();
      handle = requestAnimationFrame(step);
    };
    handle = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(handle);
    };
  }, []);
}
