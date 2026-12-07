import type { ComponentChildren } from 'preact';
import { actions } from '@/store';
import { Panel } from '../components';
import { useNavLayer } from '../hooks/useNavLayer';
import { classNames } from '../utils/classNames';
import './OverlayFrame.css';

interface OverlayFrameProps {
  title: string;
  onBack: () => void;
  footer: ComponentChildren;
  class?: string;
  children?: ComponentChildren;
}

export function OverlayFrame({
  title,
  onBack,
  footer,
  class: className,
  children,
}: OverlayFrameProps) {
  const layer = useNavLayer<HTMLDivElement>({
    onBack: () => {
      actions.playUiSound('back');
      onBack();
    },
  });
  return (
    <div class="overlay-backdrop">
      <Panel class={classNames('overlay-panel', className)}>
        <div ref={layer} class="overlay-layer" data-nav-layer="">
          <header class="overlay-header">
            <h1 class="overlay-title cb-display">{title}</h1>
          </header>
          <div class="overlay-body">{children}</div>
          <footer class="overlay-footer">{footer}</footer>
        </div>
      </Panel>
    </div>
  );
}
