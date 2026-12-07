import {
  BUILD_REACH,
  HERO_PHYSICS,
  TICK_RATE,
  TURRET_KINDS,
  TURRET_MAX_LEVEL,
  TURRETS,
  type TurretKind,
  turretTotalCost,
} from '@shared/constants';
import type { BuildCommand, HeroState, StageDef, TurretView } from '@shared/types';
import { HERO_ACT } from '@shared/types';
import type { InputSample, MenuIntent } from '../input';
import type { MatchClient, MatchFrame } from '../session';
import { buildMenu, closeBuildMenuState } from '../store';
import type { BuildMenuState, BuildOption } from '../types/app';
import type { BuildHighlight, GameView } from '../view';

const INFO_REACH = BUILD_REACH * 2.4;
const AIM_THRESHOLD = 0.5;
const POINTER_PICK_RADIUS = 18;
const QUICK_INTENTS: MenuIntent[] = ['turret1', 'turret2', 'turret3', 'turret4'];

type SendBuild = (localIndex: number, command: BuildCommand) => void;

interface OpenMenu {
  localIndex: number;
  slot: number;
  socket: number;
  sticky: boolean;
  highlighted: number;
}

function heroDistance(hero: HeroState, stage: StageDef, socket: number): number {
  const target = stage.sockets[socket];
  return Math.hypot(hero.x - target.x, hero.y - HERO_PHYSICS.height * 0.5 - target.y);
}

function nearestSocket(hero: HeroState, stage: StageDef, limit: number): number {
  let best = -1;
  let bestDistance = limit;
  for (let index = 0; index < stage.sockets.length; index += 1) {
    const distance = heroDistance(hero, stage, index);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = index;
    }
  }
  return best;
}

function wedgeFromAim(sample: InputSample): number {
  if (Math.abs(sample.aimX) < AIM_THRESHOLD && Math.abs(sample.aimY) < AIM_THRESHOLD) {
    return -1;
  }
  if (Math.abs(sample.aimY) >= Math.abs(sample.aimX)) {
    return sample.aimY < 0 ? 0 : 2;
  }
  return sample.aimX > 0 ? 1 : 3;
}

export class BuildController {
  hoverSocket = -1;
  private menu: OpenMenu | null = null;
  private readonly held = [false, false, false, false];
  private readonly send: SendBuild;
  private readonly feedback: (sound: 'select' | 'denied' | 'move') => void;

  constructor(send: SendBuild, feedback: (sound: 'select' | 'denied' | 'move') => void) {
    this.send = send;
    this.feedback = feedback;
  }

  get openFor(): number {
    return this.menu && !this.menu.sticky ? this.menu.localIndex : -1;
  }

  close(): void {
    this.menu = null;
    closeBuildMenuState();
  }

  open(localIndex: number, slot: number, socket: number, sticky: boolean): void {
    this.menu = { localIndex, slot, socket, sticky, highlighted: -1 };
    this.feedback('move');
  }

  private discount(match: MatchClient, slot: number, cost: number): number {
    const derived = match.derived[slot];
    return Math.max(1, Math.round(cost * (1 - (derived ? derived.buildDiscount : 0))));
  }

  chooseKind(kind: TurretKind): void {
    const menu = this.menu;
    if (!menu) {
      return;
    }
    this.send(menu.localIndex, { type: 'build', socket: menu.socket, kind });
    this.feedback('select');
    this.close();
  }

  upgrade(): void {
    const menu = this.menu;
    if (!menu) {
      return;
    }
    this.send(menu.localIndex, { type: 'upgrade', socket: menu.socket });
    this.feedback('select');
    this.close();
  }

  sell(): void {
    const menu = this.menu;
    if (!menu) {
      return;
    }
    this.send(menu.localIndex, { type: 'sell', socket: menu.socket });
    this.feedback('select');
    this.close();
  }

  private chooseWedge(wedge: number, occupied: boolean): void {
    if (wedge < 0) {
      this.close();
      return;
    }
    if (!occupied) {
      this.chooseKind(TURRET_KINDS[wedge]);
    } else if (wedge === 0) {
      this.upgrade();
    } else if (wedge === 2) {
      this.sell();
    } else {
      this.close();
    }
  }

  handlePlayer(
    localIndex: number,
    slot: number,
    hero: HeroState | null,
    sample: InputSample,
    intents: MenuIntent[],
    frame: MatchFrame,
    stage: StageDef,
  ): void {
    const wasHeld = this.held[localIndex];
    this.held[localIndex] = sample.buildHeld;
    if (!hero || hero.act === HERO_ACT.down) {
      if (this.menu?.localIndex === localIndex && !this.menu.sticky) {
        this.close();
      }
      return;
    }
    const occupiedAt = (socket: number): boolean =>
      frame.turrets.some((turret) => turret.socket === socket);
    if (sample.buildHeld && !wasHeld) {
      let socket = nearestSocket(hero, stage, BUILD_REACH);
      if (socket < 0) {
        socket = nearestSocket(hero, stage, INFO_REACH);
      }
      if (socket < 0) {
        this.feedback('denied');
      } else {
        this.open(localIndex, slot, socket, false);
      }
    }
    const menu = this.menu;
    if (menu && menu.localIndex === localIndex && !menu.sticky) {
      const wedge = wedgeFromAim(sample);
      if (wedge >= 0 && wedge !== menu.highlighted) {
        menu.highlighted = wedge;
        this.feedback('move');
      }
      if (!sample.buildHeld) {
        this.chooseWedge(menu.highlighted, occupiedAt(menu.socket));
      }
    }
    for (const intent of intents) {
      const quick: number = QUICK_INTENTS.indexOf(intent);
      if (quick < 0) {
        continue;
      }
      const active = this.menu;
      if (active && active.localIndex === localIndex) {
        this.chooseWedge(quick, occupiedAt(active.socket));
        continue;
      }
      const socket = nearestSocket(hero, stage, BUILD_REACH);
      if (socket < 0) {
        this.feedback('denied');
      } else if (!occupiedAt(socket)) {
        this.send(localIndex, { type: 'build', socket, kind: TURRET_KINDS[quick] });
        this.feedback('select');
      } else if (quick === 0) {
        this.send(localIndex, { type: 'upgrade', socket });
        this.feedback('select');
      }
    }
  }

  pointerMove(view: GameView, canvasX: number, canvasY: number): void {
    const world = view.screenToWorld(canvasX, canvasY);
    this.hoverSocket = view.socketAt(world.x, world.y, POINTER_PICK_RADIUS);
  }

  pointerDown(
    view: GameView,
    canvasX: number,
    canvasY: number,
    localIndex: number,
    slot: number,
  ): boolean {
    const world = view.screenToWorld(canvasX, canvasY);
    const socket = view.socketAt(world.x, world.y, POINTER_PICK_RADIUS + 6);
    if (socket < 0) {
      if (this.menu?.sticky) {
        this.close();
      }
      return false;
    }
    this.open(localIndex, slot, socket, true);
    return true;
  }

  refresh(
    frame: MatchFrame,
    match: MatchClient,
    view: GameView,
    cssScale: number,
  ): BuildHighlight | null {
    const menu = this.menu;
    if (!menu) {
      closeBuildMenuState();
      if (this.hoverSocket >= 0) {
        const hovered = frame.turrets.find((turret) => turret.socket === this.hoverSocket);
        return {
          socket: this.hoverSocket,
          kind: hovered ? hovered.kind : 'pulse',
          level: hovered ? hovered.level : 1,
        };
      }
      return null;
    }
    const hero = frame.heroes[menu.slot];
    const stage = match.stageDef;
    const socket = stage.sockets[menu.socket];
    if (!hero || !socket) {
      this.close();
      return null;
    }
    const turret: TurretView | undefined = frame.turrets.find(
      (candidate) => candidate.socket === menu.socket,
    );
    const crystals = frame.latest.crystals;
    const screen = view.worldToScreen(socket.x, socket.y);
    const options: BuildOption[] = TURRET_KINDS.map((kind) => {
      const cost = this.discount(match, menu.slot, TURRETS[kind].levels[0].cost);
      return {
        kind,
        name: TURRETS[kind].name,
        role: TURRETS[kind].role,
        cost,
        affordable: crystals >= cost,
      };
    });
    let turretInfo: BuildMenuState['turret'] = null;
    if (turret) {
      const canUpgrade = turret.status === 'online' && turret.level < TURRET_MAX_LEVEL;
      const upgradeCost = canUpgrade
        ? this.discount(match, menu.slot, TURRETS[turret.kind].levels[turret.level].cost)
        : 0;
      turretInfo = {
        kind: turret.kind,
        name: TURRETS[turret.kind].name,
        level: turret.level,
        status: turret.status,
        upgradeCost,
        canUpgrade,
        upgradeAffordable: crystals >= upgradeCost,
        canSell: turret.builder === menu.slot && turret.sellTicksLeft > 0,
        sellSeconds: Math.ceil(turret.sellTicksLeft / TICK_RATE),
        refund: turretTotalCost(turret.kind, turret.level),
      };
    }
    buildMenu.value = {
      open: true,
      localIndex: menu.localIndex,
      slot: menu.slot,
      socket: menu.socket,
      screenX: screen.x * cssScale,
      screenY: screen.y * cssScale,
      inReach: heroDistance(hero, stage, menu.socket) <= BUILD_REACH,
      highlighted: menu.highlighted,
      options,
      turret: turretInfo,
    };
    const highlightedKind = turret
      ? turret.kind
      : menu.highlighted >= 0
        ? TURRET_KINDS[menu.highlighted]
        : 'pulse';
    return { socket: menu.socket, kind: highlightedKind, level: turret ? turret.level : 1 };
  }
}
