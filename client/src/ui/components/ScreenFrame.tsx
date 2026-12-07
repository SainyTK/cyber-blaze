import type { ComponentChildren, RefObject } from 'preact';
import { classNames } from '../utils/classNames';
import './ScreenFrame.css';

interface ScreenFrameProps {
  title: string;
  layer: RefObject<HTMLDivElement | null>;
  seats?: boolean;
  aside?: ComponentChildren;
  footer?: ComponentChildren;
  class?: string;
  children?: ComponentChildren;
}

export function ScreenFrame({
  title,
  layer,
  seats = false,
  aside,
  footer,
  class: className,
  children,
}: ScreenFrameProps) {
  return (
    <div
      ref={layer}
      class={classNames('screen-frame', className)}
      data-nav-layer=""
      data-nav-mode={seats ? 'seats' : 'shared'}
    >
      <header class="screen-header">
        <h1 class="screen-title cb-display">{title}</h1>
        {aside ? <div class="screen-aside">{aside}</div> : null}
      </header>
      <div class="screen-body">{children}</div>
      {footer ? <footer class="screen-footer">{footer}</footer> : null}
    </div>
  );
}
