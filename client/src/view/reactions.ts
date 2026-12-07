import { BOSSES, ELEMENT_COLOR, HERO_IDS, type HeroId, TURRETS } from '@shared/constants';
import { turretPivot } from '@shared/sim';
import type { BuildDenyReason, GameEvent } from '@shared/types';
import type { MusicId } from '../audio';
import type { AnnouncementKind } from '../types/app';
import type { BossVisuals } from './boss-visuals';
import { playAt, type ViewContext } from './context';
import type { EnemyVisuals } from './enemy-visuals';
import type { FieldVisuals } from './field-visuals';
import type { HeroVisuals } from './hero-visuals';

export interface ViewHooks {
  announce(kind: AnnouncementKind, title: string, subtitle: string, seconds: number): void;
  toast(text: string): void;
  hitStop(frames: number): void;
  slowMotion(seconds: number): void;
  music(track: MusicId | null): void;
  rumble(slot: number, strength: number, milliseconds: number): void;
}

export interface ReactionTargets {
  heroes: HeroVisuals;
  enemies: EnemyVisuals;
  field: FieldVisuals;
  boss: BossVisuals;
  hooks: ViewHooks;
  heroIds: (HeroId | null)[];
  isLocal(slot: number): boolean;
  consumeHitCredit(slot: number, enemyId: number): boolean;
  enemyPosition(id: number): { x: number; y: number } | null;
  state: ReactionState;
}

export interface ReactionState {
  coreFlash: number;
  screenFlash: number;
  bossFocus: number;
  bossX: number;
  bossY: number;
  overloadClock: number;
  duckClock: number;
}

const DENY_TEXT: Record<BuildDenyReason, string> = {
  crystals: 'NOT ENOUGH CRYSTALS',
  reach: 'OUT OF REACH',
  occupied: 'SOCKET IN USE',
  maxLevel: 'MAX LEVEL',
  notBuilder: 'ONLY THE BUILDER CAN SELL',
  windowClosed: 'SELL WINDOW CLOSED',
};

function scrap(context: ViewContext) {
  return context.atlas.manifest.sets.scrap?.frames ?? [];
}

function reactToHit(
  context: ViewContext,
  targets: ReactionTargets,
  event: Extract<GameEvent, { type: 'hit' }>,
): void {
  const { effects } = context;
  const local = event.slot >= 0 && targets.isLocal(event.slot);
  const color = event.element !== 'none' ? ELEMENT_COLOR[event.element] : 0xfff0b0;
  if (event.target === 'enemy' || event.target === 'boss') {
    if (event.blocked) {
      effects.sparks(event.x, event.y, 6, 0xcfe8ff, 150, -event.dir, 0.8);
      playAt(context, 'shieldClang', event.x, 0.8);
      return;
    }
    if (event.target === 'enemy') {
      targets.enemies.hit(event.targetId, context.time, event.heavy, event.dir);
    } else {
      targets.boss.hit(event.heavy);
    }
    const byHero = event.source === 'melee' || event.source === 'skill' || event.source === 'shot';
    const predicted =
      event.target === 'enemy' &&
      event.source !== 'shot' &&
      local &&
      targets.consumeHitCredit(event.slot, event.targetId);
    if (!predicted) {
      effects.sparks(
        event.x,
        event.y,
        event.heavy ? 11 : byHero ? 5 : 2,
        color,
        event.heavy ? 200 : 130,
        event.dir,
        1.1,
      );
      if (event.source === 'melee' || event.source === 'skill') {
        effects.flash(
          event.x,
          event.y,
          event.heavy ? 64 : 40,
          color,
          event.heavy ? 0.8 : 0.45,
          0.08,
        );
        playAt(context, event.heavy ? 'slashHitHeavy' : 'slashHit', event.x);
        if (local) {
          targets.hooks.hitStop(event.heavy ? 6 : 3);
          targets.heroes.freeze(event.slot, event.heavy ? 0.1 : 0.06);
          context.camera.addShake(event.heavy ? 0.3 : 0.1);
          targets.hooks.rumble(event.slot, event.heavy ? 0.8 : 0.4, event.heavy ? 120 : 60);
        }
      } else if (event.source === 'shot') {
        playAt(context, 'enemyHit', event.x, 0.6);
      }
    }
    if (event.element === 'fire' && event.source !== 'status') {
      playAt(context, 'elementFire', event.x, 0.6);
    } else if (event.element === 'ice') {
      playAt(context, 'elementIce', event.x, 0.6);
    } else if (
      event.element === 'thunder' &&
      event.source !== 'turret' &&
      event.source !== 'status'
    ) {
      playAt(context, 'elementThunder', event.x, 0.6);
    }
    if (event.damage >= 1 && (byHero || event.weak)) {
      const text = `${Math.round(event.damage)}${event.weak ? '!' : ''}`;
      effects.number(
        event.x,
        event.y - 14,
        text,
        event.weak ? 0xffe45a : event.element !== 'none' ? color : 0xffffff,
      );
    }
    return;
  }
  if (event.target === 'hero') {
    effects.number(event.x, event.y - 20, `${Math.round(event.damage)}`, 0xff5a5a);
    if (targets.isLocal(event.slot)) {
      targets.hooks.rumble(event.slot, 1, 180);
    }
    return;
  }
  if (event.target === 'barrier') {
    targets.field.barrierFlash(event.targetId);
    effects.sparks(event.x, event.y, 4, 0x7dffb0, 110, event.dir, 0.8);
    playAt(context, 'barrierHit', event.x, 0.7);
    return;
  }
  if (event.target === 'turret') {
    effects.sparks(event.x, event.y, 6, 0xffd0a0, 130);
    playAt(context, 'enemyHit', event.x, 0.7);
  }
}

export function reactToEvent(
  context: ViewContext,
  targets: ReactionTargets,
  event: GameEvent,
): void {
  const { effects, stageDef } = context;
  const hooks = targets.hooks;
  const state = targets.state;
  switch (event.type) {
    case 'hit':
      reactToHit(context, targets, event);
      break;
    case 'enemyDown':
      targets.enemies.kill(event.kind, event.x, event.y, event.dir);
      playAt(context, 'enemyDown', event.x, 0.7);
      break;
    case 'explosion': {
      const color = event.element !== 'none' ? ELEMENT_COLOR[event.element] : 0xffb060;
      effects.explosion(event.x, event.y, Math.max(10, event.radius), color, scrap(context));
      context.camera.addShake(Math.min(0.5, event.radius / 110));
      const sound =
        event.kind === 'mortar'
          ? 'mortarThump'
          : event.kind === 'mine'
            ? 'mineBlast'
            : event.kind === 'bomb'
              ? 'bombBlast'
              : event.kind === 'small'
                ? 'explosionSmall'
                : 'explosionLarge';
      playAt(context, sound, event.x);
      break;
    }
    case 'shotFired': {
      if (event.kind === 'pulse') {
        targets.field.recoil(event.socket);
        effects.flash(event.x, event.y, 40, 0x5fe8ff, 0.9, 0.06);
        playAt(context, 'pulseFire', event.x, 0.55);
      } else if (event.kind === 'mortar') {
        targets.field.recoil(event.socket);
        effects.flash(event.x, event.y, 70, 0xffb347, 1.3, 0.12);
        effects.smoke(event.x, event.y, 4, 0x6a6460, 18);
        playAt(context, 'mortarFire', event.x);
      } else if (event.kind === 'rifle') {
        effects.flash(event.x, event.y, 36, 0xff5040, 0.9, 0.06);
        playAt(context, 'rifleShot', event.x, 0.6);
      } else if (event.kind === 'sniper') {
        effects.flash(event.x, event.y, 80, 0xff2a6d, 1.5, 0.12);
        playAt(context, 'sniperShot', event.x);
      } else if (event.kind === 'bossOrb') {
        effects.flash(event.x, event.y, 60, 0xff6a3a, 1.1, 0.1);
      }
      break;
    }
    case 'arc':
      effects.bolt(
        event.points,
        event.socket >= 0 ? TURRETS.coil.color : ELEMENT_COLOR.thunder,
        event.socket >= 0 ? 2 : 2.5,
      );
      playAt(
        context,
        event.socket >= 0 ? 'coilCrack' : 'elementThunder',
        event.points[0] ?? 0,
        0.8,
      );
      break;
    case 'scorch':
      effects.decal(event.x, event.y, event.radius, event.ticks / 60);
      break;
    case 'turretBuilt':
      targets.field.forget(event.socket);
      break;
    case 'turretUpgraded': {
      const pivot = turretPivot(stageDef.sockets[event.socket]);
      effects.ring(pivot.x, pivot.y, 6, 34, TURRETS[event.kind].color, 0.4);
      effects.flash(pivot.x, pivot.y, 90, TURRETS[event.kind].color, 1.3, 0.25);
      playAt(context, 'turretUpgrade', pivot.x);
      break;
    }
    case 'turretSold': {
      const pivot = turretPivot(stageDef.sockets[event.socket]);
      targets.field.forget(event.socket);
      effects.smoke(pivot.x, pivot.y, 6, 0x8a8fa0, 20);
      playAt(context, 'turretSell', pivot.x);
      break;
    }
    case 'turretOnline': {
      const pivot = turretPivot(stageDef.sockets[event.socket]);
      effects.flash(pivot.x, pivot.y, 80, TURRETS[event.kind].color, 1.2, 0.2);
      effects.ring(pivot.x, pivot.y, 4, 22, TURRETS[event.kind].color, 0.3);
      playAt(context, 'turretOnline', pivot.x, 0.8);
      break;
    }
    case 'turretOffline': {
      const pivot = turretPivot(stageDef.sockets[event.socket]);
      effects.sparks(pivot.x, pivot.y, 14, 0x9fd8ff, 170);
      effects.smoke(pivot.x, pivot.y, 5, 0x30303a, 24);
      playAt(context, 'turretOffline', pivot.x);
      break;
    }
    case 'barrierDown': {
      const socket = stageDef.sockets[event.socket];
      effects.sparks(socket.x, socket.y - 20, 16, 0x7dffb0, 180);
      playAt(context, 'barrierDown', socket.x);
      break;
    }
    case 'barrierUp':
      playAt(context, 'barrierUp', stageDef.sockets[event.socket].x, 0.8);
      break;
    case 'buildDenied':
      if (targets.isLocal(event.slot)) {
        context.audio.playSfx('buildDenied');
        hooks.toast(DENY_TEXT[event.reason]);
      }
      break;
    case 'crystalDrop':
      playAt(context, 'crystalDrop', event.x, 0.35);
      break;
    case 'crystalPickup':
      effects.ring(event.x, event.y, 2, 9, 0xffe08a, 0.18);
      playAt(context, 'crystalPickup', event.x, 0.5, 1 + Math.min(0.5, event.value * 0.02));
      break;
    case 'heroCue': {
      const heroId = targets.heroIds[event.slot] ?? HERO_IDS[0];
      targets.heroes.cue(
        context,
        event.slot,
        heroId,
        event.cue,
        event.x,
        event.y,
        event.facing,
        targets.isLocal(event.slot),
      );
      break;
    }
    case 'reviveProgress':
      break;
    case 'sniperLock': {
      const position = targets.enemyPosition(event.id);
      playAt(context, 'sniperLock', position ? position.x : context.camera.centerX, 0.8);
      break;
    }
    case 'mineArmed':
      playAt(context, 'mineArm', event.x);
      break;
    case 'waveStart':
      context.audio.playSfx('waveSiren');
      hooks.announce('wave', `WAVE ${event.wave}`, `OF ${event.total}`, 2.2);
      break;
    case 'waveSpawnsDone':
      break;
    case 'bossWarning':
      context.audio.playSfx('bossWarning');
      context.audio.setMusicDucked(true);
      state.duckClock = 3.2;
      hooks.announce('warning', 'WARNING', BOSSES[event.boss].name, 3);
      break;
    case 'bossIntro':
      context.audio.playSfx('bossIntro');
      hooks.music('boss');
      hooks.announce('bossName', BOSSES[event.boss].name, BOSSES[event.boss].epithet, 2.6);
      state.bossFocus = 2.2;
      state.bossX = event.x;
      state.bossY = event.y;
      context.camera.addShake(0.5);
      break;
    case 'bossTelegraph':
      playAt(context, 'bossTelegraph', event.x, 0.8);
      break;
    case 'bossStrike':
      effects.ring(event.x, event.y, 10, 64, 0xffb060, 0.3, 0.4);
      effects.sparks(event.x, event.y - 4, 16, 0xffd0a0, 220);
      effects.smoke(event.x, event.y, 6, 0x6a605a, 26);
      effects.flash(event.x, event.y - 10, 130, 0xff8a4a, 1.1, 0.2);
      effects.debris(event.x, event.y - 4, scrap(context), 3, 0, 150);
      context.camera.addShake(0.45);
      playAt(context, 'bossStrike', event.x);
      break;
    case 'bossStep': {
      const distance = Math.abs(event.x - context.camera.centerX);
      context.camera.addShake(Math.max(0, 0.22 - distance / 2400));
      effects.smoke(event.x, event.y, 3, 0x7a7068, 10);
      playAt(context, 'bossStep', event.x, 0.9);
      break;
    }
    case 'bossPhase':
      context.audio.playSfx('bossPhase');
      state.screenFlash = 0.35;
      hooks.announce(
        'phase',
        event.desperation ? 'DESPERATION' : `PHASE ${event.phase + 1}`,
        '',
        1.8,
      );
      break;
    case 'bossStagger':
      effects.sparks(event.x, event.y, 26, 0xfff0b0, 240);
      effects.flash(event.x, event.y, 170, 0xffffff, 1.8, 0.25);
      playAt(context, 'bossStagger', event.x);
      break;
    case 'bossDown':
      context.audio.playSfx('bossDown');
      state.screenFlash = 0.7;
      context.camera.addShake(0.9);
      hooks.slowMotion(0.9);
      hooks.music(BOSSES[event.boss].isMidBoss ? (stageDef.musicTrack as MusicId) : null);
      break;
    case 'coreHit':
      state.coreFlash = 0.3;
      effects.sparks(event.x, event.y, 12, 0xffe08a, 180);
      effects.ring(event.x, event.y, 8, 40, 0xff3b30, 0.3);
      context.camera.addShake(0.3);
      playAt(context, 'coreHit', event.x);
      if (event.hpFraction < 0.3) {
        context.audio.playSfx('coreAlarm', { gain: 0.6 });
      }
      break;
    case 'coreDown':
      context.audio.playSfx('coreOverload');
      hooks.music(null);
      hooks.announce('coreDown', 'CORE LOST', '', 5);
      state.overloadClock = 0.0001;
      break;
    case 'squadWipe':
      context.audio.playSfx('squadWipe');
      hooks.announce('squadWipe', 'SQUAD DOWN', 'RESPAWNING AT THE CORE', 4);
      break;
    case 'squadRespawn':
      effects.ring(stageDef.core.x, stageDef.core.y - 40, 10, 90, 0xffe08a, 0.5);
      effects.flash(stageDef.core.x, stageDef.core.y - 40, 200, 0xffe08a, 1.6, 0.4);
      break;
    case 'stageClear':
      context.audio.playSfx('stageClear');
      hooks.music('victory');
      hooks.announce('stageClear', 'STAGE CLEAR', '', 3);
      break;
  }
}
