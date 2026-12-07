import type { BuildCommand } from '../types/input';
import { stepBoss } from './boss';
import { recordEnemyHistory, removeDeadEnemies, splitDeadCarriers, stepEnemies } from './enemies';
import { stepHazards } from './hazards';
import { stepPickups } from './pickups';
import { stepShots } from './shots';
import { flushHeroCues, stepRevives, stepSquad } from './squad';
import { applyBuildCommands, stepTurrets } from './turrets';
import { stepMatch } from './waves';
import type { World } from './world';

export function queueBuildCommand(world: World, slot: number, command: BuildCommand): void {
  world.buildQueue.push({ slot, command });
}

const NO_VIEW_TICKS: number[] = [];

export function stepWorld(
  world: World,
  buttons: number[],
  viewTicks: number[] = NO_VIEW_TICKS,
): void {
  world.tick += 1;
  applyBuildCommands(world);
  stepSquad(world, buttons, viewTicks);
  if (world.phase !== 'coreDown') {
    stepEnemies(world);
    stepTurrets(world);
    stepBoss(world);
  }
  stepShots(world);
  stepHazards(world);
  splitDeadCarriers(world);
  removeDeadEnemies(world);
  recordEnemyHistory(world);
  stepPickups(world);
  stepRevives(world);
  stepMatch(world);
  flushHeroCues(world);
}

export function matchOutcome(world: World): 'running' | 'cleared' | 'failed' {
  if (world.resultEmitted) {
    return 'cleared';
  }
  if (world.phase === 'coreDown' && world.phaseTicksLeft <= 0) {
    return 'failed';
  }
  return 'running';
}
