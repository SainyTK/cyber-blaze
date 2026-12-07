import { HERO_IDS, HEROES, type HeroId } from '@shared/constants';
import type { SeatState } from '@shared/types';
import { actions, room } from '@/store';
import { PixelIcon, Portrait } from '../../components';
import { layoutMode, portraitPixels, roomyLayout } from '../../state';
import './HeroPicker.css';

const CROP_FRACTION = 2 / 3;

interface HeroPickerProps {
  seat: SeatState;
}

export function HeroPicker({ seat }: HeroPickerProps) {
  const seats = room.value?.seats ?? [];
  const takenHeroes = seats
    .filter((other) => other.occupied && other.slot !== seat.slot)
    .map((other) => other.heroId);
  const firstFree = HERO_IDS.find((heroId) => !takenHeroes.includes(heroId));
  const pixels = portraitPixels(24);
  const cropped = !roomyLayout.value && layoutMode.value !== 'portrait';
  const pick = (heroId: HeroId, blocked: boolean) => {
    if (blocked) {
      actions.playUiSound('denied');
      return;
    }
    actions.playUiSound('select');
    actions.pickHero(seat.localIndex, heroId);
  };
  return (
    <div class="hero-picker">
      {HERO_IDS.map((heroId) => {
        const locked = takenHeroes.includes(heroId);
        return (
          <button
            key={heroId}
            type="button"
            class="hero-picker-option"
            style={{ '--option-color': HEROES[heroId].colorCss }}
            data-nav={`hero:${heroId}`}
            data-nav-default={seat.heroId === null && heroId === firstFree ? '' : undefined}
            aria-label={HEROES[heroId].name}
            aria-pressed={seat.heroId === heroId}
            aria-disabled={locked || seat.ready}
            onClick={() => {
              pick(heroId, locked || seat.ready);
            }}
          >
            <Portrait
              heroId={heroId}
              pixels={pixels}
              crop={cropped ? Math.round(pixels * CROP_FRACTION) : undefined}
            />
            {locked ? <PixelIcon name="lock" class="hero-picker-lock" /> : null}
          </button>
        );
      })}
    </div>
  );
}
