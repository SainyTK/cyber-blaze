import {
  UPGRADE_MAX_RANK,
  UPGRADE_RANK_COST,
  UPGRADES,
  type UpgradeTrack,
} from '@shared/constants';
import type { SeatState } from '@shared/types';
import { actions } from '@/store';
import { PixelIcon } from '../../components';
import { classNames } from '../../utils/classNames';
import { UpgradeDetail } from './UpgradeDetail';
import './UpgradeRow.css';

export const UPGRADE_FOCUS_PREFIX = 'upgrade:';

const RANK_PIPS = Array.from({ length: UPGRADE_MAX_RANK }, (_, index) => index);

interface UpgradeRowProps {
  seat: SeatState;
  track: UpgradeTrack;
  showDescription: boolean;
}

export function UpgradeRow({ seat, track, showDescription }: UpgradeRowProps) {
  const rank = seat.ranks[track] ?? 0;
  const maxed = rank >= UPGRADE_MAX_RANK;
  const cost = maxed ? 0 : UPGRADE_RANK_COST[rank];
  const blocked = maxed || seat.ready || seat.skillPoints < cost;
  return (
    <button
      type="button"
      class="upgrade-row"
      data-nav={`${UPGRADE_FOCUS_PREFIX}${track}`}
      aria-disabled={blocked}
      onClick={() => {
        if (blocked) {
          actions.playUiSound('denied');
          return;
        }
        actions.playUiSound('select');
        actions.buyUpgrade(seat.localIndex, track);
      }}
    >
      <span class="upgrade-row-name">{UPGRADES[track].name}</span>
      <span class="upgrade-row-pips">
        {RANK_PIPS.map((pip) => (
          <span
            key={pip}
            class={classNames('upgrade-row-pip', pip < rank && 'upgrade-row-pip-on')}
          />
        ))}
      </span>
      <span class="upgrade-row-cost">
        {maxed ? (
          'MAX'
        ) : (
          <>
            <PixelIcon name="point" />
            <span>{cost}</span>
          </>
        )}
      </span>
      {showDescription ? (
        <UpgradeDetail class="upgrade-row-description" track={track} heroId={seat.heroId} />
      ) : null}
    </button>
  );
}
