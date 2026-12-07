import { useEffect, useRef } from 'preact/hooks';
import { actions, boot, viewport } from '@/store';
import { Logotype } from '../../components';
import { useNavLayer } from '../../hooks/useNavLayer';
import { guardAllIntents } from '../../navigation';
import { classNames } from '../../utils/classNames';
import { clampFraction, formatPercent } from '../../utils/format';
import './BootScreen.css';

export function BootScreen() {
  const { progress, label, failed } = boot.value;
  const loaded = !failed && progress >= 1;
  const started = useRef(false);
  const start = () => {
    if (!loaded || started.current) {
      return false;
    }
    started.current = true;
    guardAllIntents();
    actions.unlockAudio();
    actions.goToTitle();
    return true;
  };
  const layer = useNavLayer<HTMLDivElement>({ onIntent: start });
  const latestStart = useRef(start);
  latestStart.current = start;
  useEffect(() => {
    const onGesture = () => {
      latestStart.current();
    };
    window.addEventListener('keydown', onGesture);
    window.addEventListener('pointerdown', onGesture);
    return () => {
      window.removeEventListener('keydown', onGesture);
      window.removeEventListener('pointerdown', onGesture);
    };
  }, []);
  return (
    <div ref={layer} class="boot-screen" data-nav-layer="">
      <Logotype />
      <div class={classNames('boot-status', failed && 'boot-status-failed')}>
        {loaded ? (
          <p class="boot-prompt">{viewport.value.touch ? 'TAP TO START' : 'PRESS ANY KEY'}</p>
        ) : (
          <>
            <div class="boot-bar">
              <div class="boot-bar-fill" style={{ width: formatPercent(progress) }} />
            </div>
            <p class="boot-label">
              <span>{label}</span>
              {failed ? null : <span>{Math.round(clampFraction(progress) * 100)}</span>}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
