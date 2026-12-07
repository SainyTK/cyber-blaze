import { GAME_TITLE } from '../constants/text';
import './Logotype.css';

export function Logotype() {
  return (
    <h1 class="logotype cb-display" aria-label={GAME_TITLE.join(' ')}>
      <span class="logotype-word logotype-cool" data-text={GAME_TITLE[0]} aria-hidden="true">
        {GAME_TITLE[0]}
      </span>
      <span class="logotype-word logotype-hot" data-text={GAME_TITLE[1]} aria-hidden="true">
        {GAME_TITLE[1]}
      </span>
      <span class="logotype-rule" aria-hidden="true" />
    </h1>
  );
}
