import '@fontsource/silkscreen/400.css';
import { App } from './app';
import { mountUi } from './ui';

const canvas = document.getElementById('game');
const uiRoot = document.getElementById('ui');
if (!(canvas instanceof HTMLCanvasElement) || !uiRoot) {
  throw new Error('Missing game canvas or UI root');
}
mountUi(uiRoot);
const app = new App(canvas);
void app.start();
