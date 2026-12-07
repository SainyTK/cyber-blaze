import '../styles/global.css';
import { effect } from '@preact/signals';
import { h, render } from 'preact';
import { screen, viewport } from '@/store';
import { App } from './App';
import { attachNavigation } from './navigation';
import { layoutMode, roomyLayout, uiUnit } from './state';

export function mountUi(root: HTMLElement): void {
  root.classList.add('cb-ui');
  effect(() => {
    root.style.setProperty('--u', `${uiUnit.value}px`);
    root.dataset.layout = layoutMode.value;
    root.dataset.roomy = roomyLayout.value ? 'yes' : 'no';
    root.dataset.touch = viewport.value.touch ? 'yes' : 'no';
    root.dataset.screen = screen.value;
    const bandHeight = viewport.value.gameHeight;
    root.style.setProperty('--game-top', bandHeight > 0 ? `${viewport.value.gameTop}px` : '0px');
    root.style.setProperty('--game-height', bandHeight > 0 ? `${bandHeight}px` : '100%');
  });
  attachNavigation(root);
  render(h(App, null), root);
}
