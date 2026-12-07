import type { HeroId } from '@shared/constants';
import { PORTRAIT_ROOT_URL } from '../constants/assets';

export function portraitUrl(heroId: HeroId): string {
  return `${PORTRAIT_ROOT_URL}/${heroId}.png`;
}
