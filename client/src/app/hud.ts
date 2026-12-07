import { BOSS_PHASE_COUNT, BOSSES, HERO_PHYSICS, TICK_RATE } from '@shared/constants';
import type { RoomState } from '@shared/types';
import { HERO_ACT } from '@shared/types';
import type { MatchClient, MatchFrame } from '../session';
import { hudBoss, hudHeroes, hudMatch } from '../store';
import type { HudHero } from '../types/app';

export function clearHud(): void {
  hudHeroes.value = [];
  hudMatch.value = null;
  hudBoss.value = null;
}

export function publishHud(
  frame: MatchFrame,
  match: MatchClient,
  room: RoomState,
  localClientId: string,
): void {
  const heroes: HudHero[] = [];
  for (const seat of room.seats) {
    const hero = frame.heroes[seat.slot];
    const derived = match.derived[seat.slot];
    if (!seat.occupied || !hero?.active || !derived) {
      continue;
    }
    const skills = derived.def.skills;
    heroes.push({
      slot: seat.slot,
      local: seat.clientId === localClientId,
      localIndex: seat.localIndex,
      name: seat.name,
      heroId: derived.def.id,
      chip: derived.loadout.chip,
      hp: Math.ceil(hero.hp),
      maxHp: hero.maxHp,
      energy: Math.floor(hero.energy),
      energyMax: HERO_PHYSICS.energyMax,
      skill1Fraction: 1 - hero.cooldown1 / derived.skillCooldownTicks[0],
      skill2Fraction: 1 - hero.cooldown2 / derived.skillCooldownTicks[1],
      skill1Affordable: hero.energy >= skills[0].energyCost,
      skill2Affordable: hero.energy >= skills[1].energyCost,
      down: hero.act === HERO_ACT.down,
      reviveFraction: hero.reviveProgress / 120,
      connected: seat.connected,
    });
  }
  hudHeroes.value = heroes;
  const latest = frame.latest;
  hudMatch.value = {
    stageId: match.stageDef.id,
    stageName: match.stageDef.name,
    phase: latest.phase,
    wave: latest.wave,
    waveCount: latest.waveCount,
    nextWaveSeconds:
      latest.phase === 'break' || latest.phase === 'intro'
        ? Math.ceil(latest.phaseTicksLeft / TICK_RATE)
        : 0,
    crystals: latest.crystals,
    coreHp: Math.ceil(latest.coreHp),
    coreMaxHp: latest.coreMaxHp,
    wipeSeconds: Math.ceil(latest.wipeTicksLeft / TICK_RATE),
    enemiesAlive: latest.enemies.length,
  };
  const boss = frame.boss;
  if (boss && boss.anim !== 'dying') {
    const def = BOSSES[boss.boss];
    hudBoss.value = {
      boss: boss.boss,
      name: def.name,
      epithet: def.epithet,
      hp: Math.ceil(boss.hp),
      maxHp: boss.maxHp,
      phase: boss.phase,
      layerCount: BOSS_PHASE_COUNT,
      desperation: boss.desperation,
      weakness: def.weakness,
    };
  } else if (hudBoss.value) {
    hudBoss.value = null;
  }
}
