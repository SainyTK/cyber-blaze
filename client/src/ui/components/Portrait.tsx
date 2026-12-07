import { HEROES, type HeroId } from '@shared/constants';
import { PORTRAIT_ART_SIZE } from '../constants/layout';
import { useImageFailed } from '../hooks/useImageFailed';
import { portraitUrl } from '../utils/assets';
import { classNames } from '../utils/classNames';
import './Portrait.css';

interface PortraitProps {
  heroId: HeroId | null;
  pixels: number;
  crop?: number;
  class?: string;
}

export function Portrait({ heroId, pixels, crop, class: className }: PortraitProps) {
  const source = heroId ? portraitUrl(heroId) : '';
  const [failed, markFailed] = useImageFailed(source);
  const frame = crop ?? pixels;
  return (
    <span
      class={classNames('portrait', className)}
      style={{ '--portrait-frame': `${frame}px`, '--portrait-art': `${pixels}px` }}
    >
      {heroId && !failed ? (
        <img
          src={source}
          alt=""
          width={PORTRAIT_ART_SIZE}
          height={PORTRAIT_ART_SIZE}
          draggable={false}
          onError={markFailed}
        />
      ) : (
        <span class="portrait-fallback cb-display">
          {heroId ? HEROES[heroId].name.charAt(0) : '?'}
        </span>
      )}
    </span>
  );
}
