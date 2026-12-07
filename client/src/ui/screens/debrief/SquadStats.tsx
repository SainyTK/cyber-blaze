import { HEROES } from '@shared/constants';
import type { HeroStats } from '@shared/types';
import { room } from '@/store';
import { Panel, SeatTag } from '../../components';
import { NEUTRAL_PLAYER_COLOR } from '../../constants/palette';
import { occupiedSeatsOf } from '../../utils/seats';
import './SquadStats.css';

const STAT_ROWS: { label: string; read: (stats: HeroStats) => number }[] = [
  { label: 'DEALT', read: (stats) => stats.damageDealt },
  { label: 'TAKEN', read: (stats) => stats.damageTaken },
  { label: 'KILLS', read: (stats) => stats.kills },
  { label: 'CRYSTALS', read: (stats) => stats.crystals },
  { label: 'BUILDS', read: (stats) => stats.builds },
  { label: 'REVIVES', read: (stats) => stats.revives },
  { label: 'DOWNS', read: (stats) => stats.downs },
];

interface SquadStatsProps {
  stats: HeroStats[];
}

export function SquadStats({ stats }: SquadStatsProps) {
  const seats = occupiedSeatsOf(room.value).filter((seat) => stats[seat.slot] !== undefined);
  return (
    <Panel class="squad-stats" title="SQUAD">
      <table class="squad-stats-table">
        <thead>
          <tr>
            <th />
            {seats.map((seat) => (
              <th
                key={seat.slot}
                scope="col"
                style={{
                  '--player-color': seat.heroId
                    ? HEROES[seat.heroId].colorCss
                    : NEUTRAL_PLAYER_COLOR,
                }}
              >
                <SeatTag slot={seat.slot} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {STAT_ROWS.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              {seats.map((seat) => (
                <td key={seat.slot}>{Math.round(row.read(stats[seat.slot]))}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
