import type { Element } from '@shared/constants';
import { INTERPOLATION_DELAY_TICKS, MAX_PLAYERS } from '@shared/constants';
import {
  activeMelee,
  clearHeroStepOutput,
  createHeroStepOutput,
  createStageRuntime,
  deriveHero,
  type HeroDerived,
  heroShotProfile,
  type StageRuntime,
  solidAtPoint,
  stepHero,
} from '@shared/sim';
import type {
  BossView,
  EnemyView,
  GameEvent,
  HazardView,
  HeroCue,
  HeroLoadout,
  HeroState,
  InputFrame,
  PickupView,
  ShotKind,
  ShotView,
  Snapshot,
  StageDef,
  TurretView,
} from '@shared/types';
import type { RoomTransport } from './transport';

const BUFFER_LIMIT = 16;
const INPUT_REDUNDANCY = 4;
const SNAP_DISTANCE = 72;
const OFFSET_DECAY = 0.82;
const SERVER_ONLY_CUES: ReadonlySet<HeroCue> = new Set(['hurt', 'down', 'revive', 'respawn']);

export interface LocalSeat {
  slot: number;
  localIndex: number;
}

export interface LocalCue {
  slot: number;
  cue: HeroCue;
  x: number;
  y: number;
  facing: number;
}

export interface PredictedHit {
  slot: number;
  enemyId: number;
  x: number;
  y: number;
  dir: number;
  heavy: boolean;
}

export interface MatchFrame {
  renderTick: number;
  latest: Snapshot;
  heroes: HeroState[];
  enemies: EnemyView[];
  shots: ShotView[];
  hazards: HazardView[];
  pickups: PickupView[];
  turrets: TurretView[];
  boss: BossView | null;
}

interface BufferedSnapshot {
  snapshot: Snapshot;
  enemies: Map<number, EnemyView>;
  shots: Map<number, ShotView>;
  pickups: Map<number, PickupView>;
}

interface LocalHero {
  seat: LocalSeat;
  derived: HeroDerived;
  state: HeroState | null;
  pending: InputFrame[];
  seq: number;
  offsetX: number;
  offsetY: number;
  previousX: number;
  previousY: number;
  currentX: number;
  currentY: number;
}

interface GhostShot {
  id: number;
  slot: number;
  kind: ShotKind;
  element: Element;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  radius: number;
  ttl: number;
  pierce: number;
}

interface QueuedEvent {
  tick: number;
  event: GameEvent;
}

export type ButtonSampler = (localIndex: number, slot: number, hero: HeroState | null) => number;

function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

function indexById<T extends { id: number }>(items: T[]): Map<number, T> {
  const map = new Map<number, T>();
  for (const item of items) {
    map.set(item.id, item);
  }
  return map;
}

export class MatchClient {
  readonly stage: StageRuntime;
  readonly stageDef: StageDef;
  readonly derived: (HeroDerived | null)[];
  private readonly transport: RoomTransport;
  private readonly locals: LocalHero[];
  private readonly buffer: BufferedSnapshot[] = [];
  private readonly events: QueuedEvent[] = [];
  private readonly cues: LocalCue[] = [];
  private readonly predictedHits: PredictedHit[] = [];
  private readonly hitCredits = new Map<string, number>();
  private readonly ghosts: GhostShot[] = [];
  private readonly output = createHeroStepOutput();
  private readonly replayOutput = createHeroStepOutput();
  private readonly delayTicks: number;
  private renderTick = 0;
  private clientTick = 0;
  private ghostId = -1;
  private lastEnemies: EnemyView[] = [];
  private frame: MatchFrame | null = null;

  constructor(
    stageDef: StageDef,
    loadouts: (HeroLoadout | null)[],
    seats: LocalSeat[],
    transport: RoomTransport,
  ) {
    this.stageDef = stageDef;
    this.stage = createStageRuntime(stageDef);
    this.transport = transport;
    this.derived = loadouts.map((loadout) => (loadout ? deriveHero(loadout) : null));
    this.delayTicks = transport.authoritativeLocally ? 1 : INTERPOLATION_DELAY_TICKS;
    this.locals = [];
    for (const seat of seats) {
      const derived = this.derived[seat.slot];
      if (derived) {
        this.locals.push({
          seat,
          derived,
          state: null,
          pending: [],
          seq: 0,
          offsetX: 0,
          offsetY: 0,
          previousX: 0,
          previousY: 0,
          currentX: 0,
          currentY: 0,
        });
      }
    }
  }

  get ready(): boolean {
    return this.buffer.length > 0;
  }

  get latest(): Snapshot | null {
    return this.buffer.length > 0 ? this.buffer[this.buffer.length - 1].snapshot : null;
  }

  get localSlots(): number[] {
    return this.locals.map((local) => local.seat.slot);
  }

  isLocal(slot: number): boolean {
    return this.locals.some((local) => local.seat.slot === slot);
  }

  localHero(slot: number): HeroState | null {
    return this.locals.find((local) => local.seat.slot === slot)?.state ?? null;
  }

  setLoadout(slot: number, loadout: HeroLoadout): void {
    if (!this.derived[slot]) {
      this.derived[slot] = deriveHero(loadout);
    }
  }

  receiveSnapshot(snapshot: Snapshot): void {
    const last = this.latest;
    if (last && snapshot.tick <= last.tick) {
      return;
    }
    this.buffer.push({
      snapshot,
      enemies: indexById(snapshot.enemies),
      shots: indexById(snapshot.shots),
      pickups: indexById(snapshot.pickups),
    });
    if (this.buffer.length > BUFFER_LIMIT) {
      this.buffer.shift();
    }
    if (
      this.buffer.length === 1 ||
      Math.abs(snapshot.tick - this.delayTicks - this.renderTick) > 20
    ) {
      this.renderTick = snapshot.tick - this.delayTicks;
    }
    for (const event of snapshot.events) {
      this.queueEvent(snapshot.tick, event);
    }
    for (const local of this.locals) {
      this.reconcile(local, snapshot);
    }
  }

  tick(sample: ButtonSampler): void {
    this.clientTick += 1;
    const latest = this.latest;
    if (latest) {
      const target = latest.tick - this.delayTicks;
      this.renderTick += 1 + (target - this.renderTick - 1) * 0.06;
    }
    for (const local of this.locals) {
      const buttons = sample(local.seat.localIndex, local.seat.slot, local.state);
      local.seq += 1;
      const frame: InputFrame = { seq: local.seq, buttons, viewTick: Math.floor(this.renderTick) };
      local.pending.push(frame);
      if (local.pending.length > 120) {
        local.pending.shift();
      }
      this.transport.sendInputs(local.seat.localIndex, local.pending.slice(-INPUT_REDUNDANCY));
      this.predict(local, buttons);
    }
    this.stepGhosts();
    for (const [key, expiry] of this.hitCredits) {
      if (expiry < this.clientTick) {
        this.hitCredits.delete(key);
      }
    }
  }

  drainEvents(alpha: number): GameEvent[] {
    const time = this.renderTick - 1 + alpha;
    const released: GameEvent[] = [];
    let write = 0;
    for (const queued of this.events) {
      if (queued.tick <= time) {
        released.push(queued.event);
      } else {
        this.events[write] = queued;
        write += 1;
      }
    }
    this.events.length = write;
    return released;
  }

  drainCues(): LocalCue[] {
    return this.cues.splice(0, this.cues.length);
  }

  drainPredictedHits(): PredictedHit[] {
    return this.predictedHits.splice(0, this.predictedHits.length);
  }

  consumeHitCredit(slot: number, enemyId: number): boolean {
    for (const key of this.hitCredits.keys()) {
      if (key.startsWith(`${slot}:${enemyId}:`)) {
        this.hitCredits.delete(key);
        return true;
      }
    }
    return false;
  }

  buildFrame(alpha: number): MatchFrame | null {
    const count = this.buffer.length;
    if (count === 0) {
      return null;
    }
    const time = this.renderTick - 1 + alpha;
    let older = this.buffer[0];
    let newer = this.buffer[count - 1];
    for (let index = count - 1; index >= 0; index -= 1) {
      if (this.buffer[index].snapshot.tick <= time) {
        older = this.buffer[index];
        newer = this.buffer[Math.min(index + 1, count - 1)];
        break;
      }
      newer = this.buffer[index];
    }
    const span = newer.snapshot.tick - older.snapshot.tick;
    const t = span > 0 ? Math.min(1, Math.max(0, (time - older.snapshot.tick) / span)) : 1;
    const latest = newer.snapshot;
    const frame: MatchFrame = this.frame ?? {
      renderTick: time,
      latest,
      heroes: [],
      enemies: [],
      shots: [],
      hazards: [],
      pickups: [],
      turrets: [],
      boss: null,
    };
    this.frame = frame;
    frame.renderTick = time;
    frame.latest = latest;
    frame.hazards = latest.hazards;
    frame.turrets = latest.turrets;
    frame.heroes = this.frameHeroes(older.snapshot, latest, t, alpha);
    frame.enemies = latest.enemies.map((enemy) => {
      const before = older.enemies.get(enemy.id);
      if (!before) {
        return enemy;
      }
      return { ...enemy, x: lerp(before.x, enemy.x, t), y: lerp(before.y, enemy.y, t) };
    });
    for (const before of older.snapshot.enemies) {
      if (!newer.enemies.has(before.id) && t < 1) {
        frame.enemies.push(before);
      }
    }
    this.lastEnemies = frame.enemies;
    frame.shots = this.frameShots(older, newer, t, time);
    frame.pickups = latest.pickups.map((pickup) => {
      const before = older.pickups.get(pickup.id);
      if (!before) {
        return pickup;
      }
      return { ...pickup, x: lerp(before.x, pickup.x, t), y: lerp(before.y, pickup.y, t) };
    });
    const bossBefore = older.snapshot.boss;
    frame.boss = latest.boss
      ? bossBefore
        ? {
            ...latest.boss,
            x: lerp(bossBefore.x, latest.boss.x, t),
            y: lerp(bossBefore.y, latest.boss.y, t),
          }
        : latest.boss
      : null;
    return frame;
  }

  private frameHeroes(older: Snapshot, latest: Snapshot, t: number, alpha: number): HeroState[] {
    const heroes: HeroState[] = [];
    for (let slot = 0; slot < MAX_PLAYERS; slot += 1) {
      const local = this.locals.find((candidate) => candidate.seat.slot === slot);
      if (local?.state) {
        heroes.push({
          ...local.state,
          x: lerp(local.previousX, local.currentX, alpha),
          y: lerp(local.previousY, local.currentY, alpha),
        });
        continue;
      }
      const after = latest.heroes[slot];
      const before = older.heroes[slot];
      if (before?.active && after.active && Math.abs(after.x - before.x) < SNAP_DISTANCE) {
        heroes.push({ ...after, x: lerp(before.x, after.x, t), y: lerp(before.y, after.y, t) });
      } else {
        heroes.push(after);
      }
    }
    return heroes;
  }

  private frameShots(
    older: BufferedSnapshot,
    newer: BufferedSnapshot,
    t: number,
    time: number,
  ): ShotView[] {
    const hideLocal = !this.transport.authoritativeLocally;
    const shots: ShotView[] = [];
    for (const shot of newer.snapshot.shots) {
      if (hideLocal && shot.slot >= 0 && this.isLocal(shot.slot)) {
        continue;
      }
      const before = older.shots.get(shot.id);
      if (before) {
        shots.push({ ...shot, x: lerp(before.x, shot.x, t), y: lerp(before.y, shot.y, t) });
      } else {
        const back = newer.snapshot.tick - time;
        shots.push({ ...shot, x: shot.x - shot.vx * back, y: shot.y - shot.vy * back });
      }
    }
    for (const ghost of this.ghosts) {
      shots.push({
        id: ghost.id,
        kind: ghost.kind,
        x: ghost.x,
        y: ghost.y,
        vx: ghost.vx,
        vy: ghost.vy,
        element: ghost.element,
        slot: ghost.slot,
        seq: 0,
      });
    }
    return shots;
  }

  private queueEvent(tick: number, event: GameEvent): void {
    const predictsLocally = !this.transport.authoritativeLocally;
    if (event.type === 'heroCue' && this.isLocal(event.slot)) {
      if (SERVER_ONLY_CUES.has(event.cue)) {
        this.events.push({ tick: 0, event });
      }
      return;
    }
    if (event.type === 'shotFired' && event.slot >= 0 && this.isLocal(event.slot)) {
      return;
    }
    if (event.type === 'hit' && event.target === 'hero' && this.isLocal(event.slot)) {
      this.events.push({ tick: 0, event });
      return;
    }
    if (predictsLocally && event.type === 'buildDenied') {
      this.events.push({ tick: 0, event });
      return;
    }
    this.events.push({ tick, event });
  }

  private reconcile(local: LocalHero, snapshot: Snapshot): void {
    const server = snapshot.heroes[local.seat.slot];
    if (!server?.active) {
      local.state = null;
      return;
    }
    const ack = snapshot.acks[local.seat.slot] ?? 0;
    let keep = 0;
    for (const frame of local.pending) {
      if (frame.seq > ack) {
        local.pending[keep] = frame;
        keep += 1;
      }
    }
    local.pending.length = keep;
    const state: HeroState = { ...server };
    for (const frame of local.pending) {
      stepHero(state, local.derived, frame.buttons, this.stage, this.replayOutput);
      clearHeroStepOutput(this.replayOutput);
    }
    const before = local.state;
    local.state = state;
    if (!before) {
      local.offsetX = 0;
      local.offsetY = 0;
      local.previousX = state.x;
      local.previousY = state.y;
      local.currentX = state.x;
      local.currentY = state.y;
      return;
    }
    const errorX = before.x - state.x;
    const errorY = before.y - state.y;
    if (Math.abs(errorX) > SNAP_DISTANCE || Math.abs(errorY) > SNAP_DISTANCE) {
      local.offsetX = 0;
      local.offsetY = 0;
      local.previousX = state.x;
      local.previousY = state.y;
      local.currentX = state.x;
      local.currentY = state.y;
      return;
    }
    local.offsetX += errorX;
    local.offsetY += errorY;
  }

  private predict(local: LocalHero, buttons: number): void {
    const state = local.state;
    if (!state) {
      return;
    }
    local.previousX = local.currentX;
    local.previousY = local.currentY;
    clearHeroStepOutput(this.output);
    stepHero(state, local.derived, buttons, this.stage, this.output);
    local.offsetX *= OFFSET_DECAY;
    local.offsetY *= OFFSET_DECAY;
    if (Math.abs(local.offsetX) < 0.05) {
      local.offsetX = 0;
    }
    if (Math.abs(local.offsetY) < 0.05) {
      local.offsetY = 0;
    }
    local.currentX = state.x + local.offsetX;
    local.currentY = state.y + local.offsetY;
    for (const cue of this.output.cues) {
      this.cues.push({ slot: state.slot, cue, x: state.x, y: state.y, facing: state.facing });
    }
    if (this.transport.authoritativeLocally) {
      return;
    }
    for (const intent of this.output.shots) {
      const profile = heroShotProfile(local.derived, intent);
      this.ghostId -= 1;
      this.ghosts.push({
        id: this.ghostId,
        slot: state.slot,
        kind: intent.kind,
        element: profile.element,
        x: intent.x,
        y: intent.y,
        vx: profile.vx,
        vy: profile.vy,
        gravity: profile.gravity,
        radius: profile.radius,
        ttl: profile.ttl,
        pierce: profile.pierce,
      });
    }
    const melee = activeMelee(state, local.derived);
    if (!melee) {
      return;
    }
    for (const enemy of this.lastEnemies) {
      const key = `${state.slot}:${enemy.id}:${state.swingId}`;
      if (this.hitCredits.has(key)) {
        continue;
      }
      const insideX = enemy.x > melee.rect.x - 8 && enemy.x < melee.rect.x + melee.rect.w + 8;
      const insideY = enemy.y > melee.rect.y && enemy.y - 28 < melee.rect.y + melee.rect.h;
      if (insideX && insideY) {
        this.hitCredits.set(key, this.clientTick + 40);
        this.predictedHits.push({
          slot: state.slot,
          enemyId: enemy.id,
          x: enemy.x,
          y: enemy.y - 14,
          dir: state.facing,
          heavy: melee.heavy,
        });
      }
    }
  }

  private stepGhosts(): void {
    let write = 0;
    for (const ghost of this.ghosts) {
      ghost.vy += ghost.gravity;
      ghost.x += ghost.vx;
      ghost.y += ghost.vy;
      ghost.ttl -= 1;
      let alive = ghost.ttl > 0 && !solidAtPoint(this.stage, ghost.x, ghost.y);
      if (alive && ghost.pierce <= 0) {
        for (const enemy of this.lastEnemies) {
          const closeX = Math.abs(enemy.x - ghost.x) < 10 + ghost.radius;
          const closeY = ghost.y > enemy.y - 40 && ghost.y < enemy.y + 2;
          if (closeX && closeY) {
            alive = false;
            break;
          }
        }
      }
      if (alive) {
        this.ghosts[write] = ghost;
        write += 1;
      }
    }
    this.ghosts.length = write;
  }
}
