import { mountNormal } from '@shared/sim';
import type { SocketMount } from '@shared/types';
import { LANE_SAMPLE_STEP, MAP_GLYPH, MAP_LANE_GLYPHS } from './constants';
import { sampleLane } from './lane-samples';
import { tileColumn, tileRow } from './tiles';
import type { StageContext } from './types';

const OVERLAY_LIFT = 2;
const ROW_LABEL_WIDTH = 3;

const SOCKET_GLYPH: Record<SocketMount, string> = {
  floor: MAP_GLYPH.socketFloor,
  ceiling: MAP_GLYPH.socketCeiling,
  wallLeft: MAP_GLYPH.socketWallLeft,
  wallRight: MAP_GLYPH.socketWallRight,
};

function columnRuler(columns: number, digitOf: (column: number) => string): string {
  let ruler = ' '.repeat(ROW_LABEL_WIDTH);
  for (let column = 0; column < columns; column += 1) {
    ruler += digitOf(column);
  }
  return ruler;
}

export function renderStageMap(context: StageContext): string[] {
  const canvas = context.def.rows.map((row) => [...row.padEnd(context.columns, '.')]);
  const plot = (x: number, y: number, glyph: string): void => {
    const column = tileColumn(x);
    const row = tileRow(y);
    if (row >= 0 && row < context.rows && column >= 0 && column < context.columns) {
      canvas[row][column] = glyph;
    }
  };
  const def = context.def;
  context.runtime.lanes.forEach((path, index) => {
    const glyph = MAP_LANE_GLYPHS[index] ?? '?';
    for (const sample of sampleLane(path, LANE_SAMPLE_STEP)) {
      plot(
        sample.x + sample.normalX * OVERLAY_LIFT,
        sample.y + sample.normalY * OVERLAY_LIFT,
        glyph,
      );
    }
  });
  for (const prop of def.props) {
    plot(prop.x, prop.y - OVERLAY_LIFT, MAP_GLYPH.prop);
  }
  for (const socket of def.sockets) {
    const normal = mountNormal(socket.mount);
    plot(
      socket.x + normal.x * OVERLAY_LIFT,
      socket.y + normal.y * OVERLAY_LIFT,
      SOCKET_GLYPH[socket.mount],
    );
  }
  for (const spawn of def.heroSpawns) {
    plot(spawn.x, spawn.y - OVERLAY_LIFT, MAP_GLYPH.heroSpawn);
  }
  plot(def.midBossAnchor.x, def.midBossAnchor.y - OVERLAY_LIFT, MAP_GLYPH.midBossAnchor);
  plot(def.bossAnchor.x, def.bossAnchor.y - OVERLAY_LIFT, MAP_GLYPH.bossAnchor);
  plot(def.core.x, def.core.y - OVERLAY_LIFT, MAP_GLYPH.core);
  return [
    columnRuler(context.columns, (column) => (column % 10 === 0 ? `${(column / 10) % 10}` : ' ')),
    columnRuler(context.columns, (column) => `${column % 10}`),
    ...canvas.map((row, index) => `${`${index}`.padStart(ROW_LABEL_WIDTH - 1)} ${row.join('')}`),
  ];
}
