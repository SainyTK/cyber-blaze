import { emptyUpgradeRanks, HERO_IDS, TURRET_KINDS } from '@shared/constants';
import {
  botButtons,
  captureSnapshot,
  createWorld,
  matchOutcome,
  queueBuildCommand,
  stepWorld,
} from '@shared/sim';
import { STAGES } from '@shared/stages';
import type { GameEvent } from '@shared/types';

const players = Number(process.argv[2] ?? 1);
const stageIndex = Number(process.argv[3] ?? 0);
const stage = STAGES[stageIndex];
const world = createWorld({
  stage,
  seed: 1234,
  loadouts: HERO_IDS.map((heroId, slot) =>
    slot < players
      ? { heroId, chip: slot % 2 === 0 ? 'fire' : 'thunder', ranks: emptyUpgradeRanks() }
      : null,
  ),
});
const counts = new Map<string, number>();
const started = performance.now();
let maxEnemies = 0;
let lastReport = 0;
const limit = 60 * 60 * 20;
while (matchOutcome(world) === 'running' && world.tick < limit) {
  const buttons = [0, 1, 2, 3].map((slot) => botButtons(world, slot));
  if (world.tick % 120 === 0) {
    for (let socket = 0; socket < stage.sockets.length; socket += 1) {
      const kind = TURRET_KINDS[socket % TURRET_KINDS.length];
      const hero = world.heroes[0];
      const target = stage.sockets[socket];
      if (!world.turrets[socket] && world.crystals >= 110) {
        hero.x = target.x;
        hero.y = target.y;
        queueBuildCommand(world, 0, { type: 'build', socket, kind });
        break;
      }
    }
  }
  stepWorld(world, buttons);
  maxEnemies = Math.max(maxEnemies, world.enemies.length);
  const snapshot = captureSnapshot(world, [0, 0, 0, 0]);
  for (const event of snapshot.events as GameEvent[]) {
    counts.set(event.type, (counts.get(event.type) ?? 0) + 1);
    if (
      event.type === 'waveStart' ||
      event.type === 'bossWarning' ||
      event.type === 'bossDown' ||
      event.type === 'coreDown'
    ) {
      console.info(
        `t=${(world.tick / 60).toFixed(1)}s`,
        JSON.stringify(event),
        `core=${world.coreHp.toFixed(0)} crystals=${world.crystals}`,
      );
    }
    if (event.type === 'stageClear') {
      console.info('RANK', JSON.stringify(event.result));
    }
  }
  if (world.tick - lastReport >= 3600) {
    lastReport = world.tick;
    console.info(
      `t=${world.tick / 60}s phase=${world.phase} wave=${world.waveIndex + 1} enemies=${world.enemies.length} core=${world.coreHp.toFixed(0)} boss=${world.boss ? world.boss.hp.toFixed(0) : '-'}`,
    );
  }
}
const elapsed = performance.now() - started;
console.info(
  `outcome=${matchOutcome(world)} ticks=${world.tick} maxEnemies=${maxEnemies} msPerTick=${(elapsed / world.tick).toFixed(4)}`,
);
console.info(JSON.stringify(Object.fromEntries(counts)));
