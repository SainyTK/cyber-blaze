import type { ComponentChildren, HTMLAttributes } from 'preact';
import { classNames } from '../utils/classNames';
import './Panel.css';

export type PanelTone = 'steel' | 'player' | 'gold';

interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'class'> {
  title?: string;
  tone?: PanelTone;
  class?: string;
  children?: ComponentChildren;
}

export function Panel({ title, tone = 'steel', class: className, children, ...rest }: PanelProps) {
  return (
    <section class={classNames('panel', `panel-${tone}`, className)} {...rest}>
      {title ? <h2 class="panel-title">{title}</h2> : null}
      {children}
    </section>
  );
}
