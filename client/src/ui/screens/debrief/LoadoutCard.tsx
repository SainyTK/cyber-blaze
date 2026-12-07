import {
  CHIP_ELEMENTS,
  type ChipElement,
  HEROES,
  UPGRADE_TRACKS,
  type UpgradeTrack,
} from '@shared/constants';
import type { SeatState } from '@shared/types';
import { actions } from '@/store';
import { Panel, PixelIcon, ReadyToggle, SeatTag } from '../../components';
import { NEUTRAL_PLAYER_COLOR } from '../../constants/palette';
import { focusKeys, ringsVisible } from '../../navigation';
import { classNames } from '../../utils/classNames';
import { ChipEffect } from './ChipEffect';
import { CHIP_FOCUS_PREFIX, ChipPicker } from './ChipPicker';
import { UpgradeDetail } from './UpgradeDetail';
import { UPGRADE_FOCUS_PREFIX, UpgradeRow } from './UpgradeRow';
import './LoadoutCard.css';

interface LoadoutCardProps {
  seat: SeatState;
  wide: boolean;
}

function keyedValue<Value extends string>(
  focusKey: string,
  prefix: string,
  values: readonly Value[],
): Value | null {
  if (!focusKey.startsWith(prefix)) {
    return null;
  }
  const candidate = focusKey.slice(prefix.length);
  return values.find((value) => value === candidate) ?? null;
}

export function LoadoutCard({ seat, wide }: LoadoutCardProps) {
  const focusKey = ringsVisible.value ? (focusKeys.value[seat.localIndex] ?? '') : '';
  const focusedTrack: UpgradeTrack | null = keyedValue(
    focusKey,
    UPGRADE_FOCUS_PREFIX,
    UPGRADE_TRACKS,
  );
  const equippedChip: ChipElement | null = CHIP_ELEMENTS.find((chip) => chip === seat.chip) ?? null;
  const shownChip = keyedValue(focusKey, CHIP_FOCUS_PREFIX, CHIP_ELEMENTS) ?? equippedChip;
  return (
    <Panel
      tone="player"
      class={classNames(
        'loadout-card',
        wide && 'loadout-card-wide',
        seat.ready && 'loadout-card-ready',
      )}
      style={{
        '--player-color': seat.heroId ? HEROES[seat.heroId].colorCss : NEUTRAL_PLAYER_COLOR,
      }}
      data-nav-seat={seat.localIndex}
    >
      <div class="loadout-card-head">
        <SeatTag slot={seat.slot} />
        <span class="loadout-card-name">{seat.name}</span>
        <span class="loadout-card-points">
          <PixelIcon name="point" />
          <span>{seat.skillPoints}</span>
        </span>
      </div>
      <ChipPicker seat={seat} shownChip={shownChip} showEffect={wide} />
      <div class="loadout-card-upgrades">
        {UPGRADE_TRACKS.map((entry) => (
          <UpgradeRow key={entry} seat={seat} track={entry} showDescription={wide} />
        ))}
      </div>
      {wide ? null : (
        <div class="loadout-card-detail">
          {focusedTrack ? (
            <UpgradeDetail track={focusedTrack} heroId={seat.heroId} />
          ) : (
            <ChipEffect chip={shownChip} />
          )}
        </div>
      )}
      <ReadyToggle
        label="READY"
        ready={seat.ready}
        navDefault
        onToggle={(ready) => {
          actions.setReady(seat.localIndex, ready);
        }}
      />
    </Panel>
  );
}
