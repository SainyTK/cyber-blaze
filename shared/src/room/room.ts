import { INPUT_QUEUE_LIMIT, MAX_PLAYERS, TICK_RATE } from '../constants/game';
import { UPGRADE_MAX_RANK, UPGRADE_RANK_COST } from '../constants/heroes';
import {
  addHeroToWorld,
  botButtons,
  captureSnapshot,
  computeRank,
  createWorld,
  matchOutcome,
  queueBuildCommand,
  stepWorld,
  type World,
} from '../sim';
import { STAGES } from '../stages';
import type { RankResult } from '../types/events';
import type { HeroLoadout } from '../types/hero';
import type { InputFrame } from '../types/input';
import type {
  ClientMessage,
  LocalPlayerInfo,
  RoomErrorCode,
  RoomState,
  SeatState,
} from '../types/protocol';
import type { Snapshot } from '../types/snapshot';
import {
  emptySeat,
  emptySeats,
  findSeat,
  firstFreeHero,
  freeSeat,
  heroTaken,
  occupiedSeats,
  sanitizeName,
  seatsOfClient,
} from './seats';

const LOBBY_DISCONNECT_GRACE_TICKS = 12 * TICK_RATE;
const MATCH_DISCONNECT_GRACE_TICKS = 5 * 60 * TICK_RATE;

export interface RoomHost {
  sendRoomState(state: RoomState): void;
  sendSnapshot(snapshot: Snapshot): void;
}

export interface RoomOptions {
  code: string;
  seed: number;
  snapshotIntervalTicks: number;
  jitterBufferFrames: number;
}

interface SlotInput {
  queue: InputFrame[];
  buttons: number;
  viewTick: number;
  ack: number;
  buffering: boolean;
}

interface ClientRecord {
  connected: boolean;
  disconnectedTicks: number;
}

export class GameRoom {
  readonly state: RoomState;
  private readonly host: RoomHost;
  private readonly options: RoomOptions;
  private readonly clients = new Map<string, ClientRecord>();
  private readonly inputs: SlotInput[];
  private readonly pendingJoin = new Set<number>();
  private world: World | null = null;
  private dirty = true;
  private seedCursor: number;

  constructor(options: RoomOptions, host: RoomHost) {
    this.options = options;
    this.host = host;
    this.seedCursor = options.seed;
    this.inputs = Array.from({ length: MAX_PLAYERS }, () => ({
      queue: [],
      buttons: 0,
      viewTick: 0,
      ack: 0,
      buffering: true,
    }));
    this.state = {
      code: options.code,
      phase: 'lobby',
      hostClientId: '',
      stageIndex: 0,
      stageId: STAGES[0].id,
      seats: emptySeats(),
      lastResult: null,
      campaignResults: STAGES.map(() => null),
      matchSeed: options.seed,
      matchId: 0,
    };
  }

  get isEmpty(): boolean {
    return this.clients.size === 0;
  }

  get hasConnectedClients(): boolean {
    for (const record of this.clients.values()) {
      if (record.connected) {
        return true;
      }
    }
    return false;
  }

  hasClient(clientId: string): boolean {
    return this.clients.has(clientId);
  }

  addClient(clientId: string, players: LocalPlayerInfo[]): RoomErrorCode | null {
    if (this.clients.has(clientId)) {
      this.setClientConnected(clientId, true);
      return null;
    }
    const wanted = Math.max(1, Math.min(players.length, MAX_PLAYERS));
    const free = this.state.seats.filter((seat) => !seat.occupied).length;
    if (free < wanted) {
      return 'roomFull';
    }
    this.clients.set(clientId, { connected: true, disconnectedTicks: 0 });
    if (this.state.hostClientId === '') {
      this.state.hostClientId = clientId;
    }
    for (let index = 0; index < wanted; index += 1) {
      this.seatPlayer(clientId, index, players[index]?.name ?? '');
    }
    this.dirty = true;
    return null;
  }

  removeClient(clientId: string): void {
    if (!this.clients.delete(clientId)) {
      return;
    }
    for (const seat of seatsOfClient(this.state, clientId)) {
      this.releaseSeat(seat);
    }
    if (this.state.hostClientId === clientId) {
      const next = this.clients.keys().next();
      this.state.hostClientId = next.done ? '' : next.value;
    }
    this.dirty = true;
  }

  setClientConnected(clientId: string, connected: boolean): void {
    const record = this.clients.get(clientId);
    if (!record) {
      return;
    }
    record.connected = connected;
    record.disconnectedTicks = 0;
    for (const seat of seatsOfClient(this.state, clientId)) {
      seat.connected = connected;
      const input = this.inputs[seat.slot];
      input.queue.length = 0;
      input.buffering = true;
      input.buttons = 0;
    }
    this.dirty = true;
  }

  pushInput(clientId: string, localIndex: number, frames: InputFrame[]): void {
    const seat = findSeat(this.state, clientId, localIndex);
    if (!seat) {
      return;
    }
    const input = this.inputs[seat.slot];
    const newest = input.queue.length > 0 ? input.queue[input.queue.length - 1].seq : input.ack;
    for (const frame of frames) {
      if (frame.seq > newest && !input.queue.some((queued) => queued.seq === frame.seq)) {
        input.queue.push(frame);
      }
    }
    input.queue.sort((a, b) => a.seq - b.seq);
  }

  handleMessage(clientId: string, message: ClientMessage): RoomErrorCode | null {
    if (!this.clients.has(clientId)) {
      return 'badRequest';
    }
    switch (message.type) {
      case 'addLocalPlayer': {
        if (!freeSeat(this.state)) {
          return 'roomFull';
        }
        const used = seatsOfClient(this.state, clientId).map((seat) => seat.localIndex);
        let localIndex = 0;
        while (used.includes(localIndex)) {
          localIndex += 1;
        }
        this.seatPlayer(clientId, localIndex, message.name);
        break;
      }
      case 'removeLocalPlayer': {
        const seat = findSeat(this.state, clientId, message.localIndex);
        if (seat && seatsOfClient(this.state, clientId).length > 1) {
          this.releaseSeat(seat);
        }
        break;
      }
      case 'setName': {
        const seat = findSeat(this.state, clientId, message.localIndex);
        if (seat) {
          seat.name = sanitizeName(message.name, seat.name);
        }
        break;
      }
      case 'pickHero': {
        const seat = findSeat(this.state, clientId, message.localIndex);
        if (!seat || this.state.phase !== 'lobby') {
          return 'badRequest';
        }
        if (message.heroId && heroTaken(this.state, message.heroId, seat.slot)) {
          return 'heroTaken';
        }
        seat.heroId = message.heroId;
        if (!message.heroId) {
          seat.ready = false;
        }
        break;
      }
      case 'setReady': {
        const seat = findSeat(this.state, clientId, message.localIndex);
        if (!seat || this.state.phase === 'playing') {
          return 'badRequest';
        }
        seat.ready = message.ready && seat.heroId !== null;
        break;
      }
      case 'setChip': {
        const seat = findSeat(this.state, clientId, message.localIndex);
        if (!seat || this.state.phase === 'playing') {
          return 'badRequest';
        }
        seat.chip = message.chip;
        break;
      }
      case 'buyUpgrade': {
        const seat = findSeat(this.state, clientId, message.localIndex);
        if (!seat || this.state.phase === 'playing') {
          return 'badRequest';
        }
        const rank = seat.ranks[message.track];
        if (rank >= UPGRADE_MAX_RANK || seat.skillPoints < UPGRADE_RANK_COST[rank]) {
          return 'badRequest';
        }
        seat.skillPoints -= UPGRADE_RANK_COST[rank];
        seat.ranks = { ...seat.ranks, [message.track]: rank + 1 };
        break;
      }
      case 'selectStage': {
        if (clientId !== this.state.hostClientId) {
          return 'notHost';
        }
        if (this.state.phase !== 'lobby' || !STAGES[message.stageIndex]) {
          return 'badRequest';
        }
        this.state.stageIndex = message.stageIndex;
        this.state.stageId = STAGES[message.stageIndex].id;
        break;
      }
      case 'build': {
        const seat = findSeat(this.state, clientId, message.localIndex);
        if (seat && this.world && this.state.phase === 'playing') {
          queueBuildCommand(this.world, seat.slot, message.command);
        }
        return null;
      }
      case 'leaveRoom': {
        this.removeClient(clientId);
        break;
      }
      case 'createRoom':
      case 'joinRoom':
      case 'ping':
        return null;
    }
    this.dirty = true;
    return null;
  }

  tick(): void {
    this.stepDisconnects();
    if (this.state.phase === 'playing' && this.world) {
      this.stepMatch(this.world);
    } else {
      this.stepReadyCheck();
    }
    if (this.dirty) {
      this.dirty = false;
      this.host.sendRoomState(this.state);
    }
  }

  private seatPlayer(clientId: string, localIndex: number, name: string): void {
    const seat = freeSeat(this.state);
    if (!seat) {
      return;
    }
    seat.occupied = true;
    seat.clientId = clientId;
    seat.localIndex = localIndex;
    seat.name = sanitizeName(name, `PLAYER ${seat.slot + 1}`);
    seat.connected = true;
    seat.ready = false;
    seat.heroId = null;
    if (this.state.phase !== 'lobby') {
      seat.heroId = firstFreeHero(this.state);
      this.pendingJoin.add(seat.slot);
    }
    this.dirty = true;
  }

  private releaseSeat(seat: SeatState): void {
    const slot = seat.slot;
    this.pendingJoin.delete(slot);
    if (this.world?.heroes[slot].active && this.state.phase === 'playing') {
      seat.connected = false;
      seat.clientId = '';
      seat.name = 'AUTO';
      this.dirty = true;
      return;
    }
    Object.assign(seat, emptySeat(slot));
    this.dirty = true;
  }

  private stepDisconnects(): void {
    for (const [clientId, record] of this.clients) {
      if (record.connected) {
        continue;
      }
      record.disconnectedTicks += 1;
      const grace =
        this.state.phase === 'playing'
          ? MATCH_DISCONNECT_GRACE_TICKS
          : LOBBY_DISCONNECT_GRACE_TICKS;
      if (record.disconnectedTicks > grace) {
        this.removeClient(clientId);
      }
    }
  }

  private loadouts(): (HeroLoadout | null)[] {
    return this.state.seats.map((seat) =>
      seat.occupied && seat.heroId
        ? { heroId: seat.heroId, chip: seat.chip, ranks: { ...seat.ranks } }
        : null,
    );
  }

  private stepReadyCheck(): void {
    const seats = occupiedSeats(this.state);
    const voters = seats.filter((seat) => seat.connected);
    if (voters.length === 0 || !voters.every((seat) => seat.ready)) {
      return;
    }
    if (this.state.phase === 'lobby' || this.state.phase === 'failed') {
      this.startMatch();
    } else if (this.state.phase === 'debrief') {
      this.startMatch();
    } else if (this.state.phase === 'ending') {
      this.state.phase = 'lobby';
      this.state.stageIndex = 0;
      this.state.stageId = STAGES[0].id;
      this.state.campaignResults = STAGES.map(() => null);
      this.state.lastResult = null;
      this.clearReady();
    }
  }

  private clearReady(): void {
    for (const seat of this.state.seats) {
      seat.ready = false;
    }
    this.dirty = true;
  }

  private startMatch(): void {
    for (const seat of occupiedSeats(this.state)) {
      if (!seat.heroId) {
        seat.heroId = firstFreeHero(this.state);
      }
    }
    this.seedCursor = (Math.imul(this.seedCursor, 1664525) + 1013904223) >>> 0;
    this.state.matchSeed = this.seedCursor;
    this.state.matchId += 1;
    this.state.phase = 'playing';
    this.pendingJoin.clear();
    this.world = createWorld({
      stage: STAGES[this.state.stageIndex],
      seed: this.seedCursor,
      loadouts: this.loadouts(),
    });
    for (const input of this.inputs) {
      input.queue.length = 0;
      input.buttons = 0;
      input.viewTick = 0;
      input.ack = 0;
      input.buffering = true;
    }
    this.clearReady();
  }

  private consumeInput(world: World, seat: SeatState): number {
    const input = this.inputs[seat.slot];
    if (!seat.connected || seat.clientId === '') {
      return botButtons(world, seat.slot);
    }
    while (input.queue.length > INPUT_QUEUE_LIMIT) {
      const dropped = input.queue.shift();
      if (dropped) {
        input.ack = dropped.seq;
      }
    }
    if (input.buffering && input.queue.length >= this.options.jitterBufferFrames) {
      input.buffering = false;
    }
    if (input.buffering) {
      return input.buttons;
    }
    const frame = input.queue.shift();
    if (!frame) {
      input.buffering = this.options.jitterBufferFrames > 0;
      return input.buttons;
    }
    input.buttons = frame.buttons;
    input.viewTick = frame.viewTick;
    input.ack = frame.seq;
    return input.buttons;
  }

  private stepMatch(world: World): void {
    const buttons = [0, 0, 0, 0];
    for (const seat of this.state.seats) {
      if (!seat.occupied || !world.heroes[seat.slot].active) {
        continue;
      }
      buttons[seat.slot] = this.consumeInput(world, seat);
    }
    if (this.pendingJoin.size > 0 && (world.phase === 'break' || world.phase === 'intro')) {
      for (const slot of this.pendingJoin) {
        const seat = this.state.seats[slot];
        if (seat.occupied && seat.heroId) {
          addHeroToWorld(world, slot, {
            heroId: seat.heroId,
            chip: seat.chip,
            ranks: { ...seat.ranks },
          });
        }
      }
      this.pendingJoin.clear();
    }
    stepWorld(
      world,
      buttons,
      this.inputs.map((input) => input.viewTick),
    );
    if (world.tick % this.options.snapshotIntervalTicks === 0) {
      this.host.sendSnapshot(
        captureSnapshot(
          world,
          this.inputs.map((input) => input.ack),
        ),
      );
    }
    const outcome = matchOutcome(world);
    if (outcome === 'cleared') {
      this.finishStage(world);
    } else if (outcome === 'failed') {
      this.host.sendSnapshot(
        captureSnapshot(
          world,
          this.inputs.map((input) => input.ack),
        ),
      );
      this.state.phase = 'failed';
      this.world = null;
      this.afterMatch();
    }
  }

  private finishStage(world: World): void {
    this.host.sendSnapshot(
      captureSnapshot(
        world,
        this.inputs.map((input) => input.ack),
      ),
    );
    const result: RankResult = computeRank(world);
    this.state.lastResult = result;
    this.state.campaignResults = this.state.campaignResults.map((existing, index) =>
      index === this.state.stageIndex ? result : existing,
    );
    for (const seat of occupiedSeats(this.state)) {
      seat.skillPoints += result.skillPoints;
    }
    if (this.state.stageIndex >= STAGES.length - 1) {
      this.state.phase = 'ending';
    } else {
      this.state.phase = 'debrief';
      this.state.stageIndex += 1;
      this.state.stageId = STAGES[this.state.stageIndex].id;
    }
    this.world = null;
    this.afterMatch();
  }

  private afterMatch(): void {
    for (const seat of this.state.seats) {
      if (seat.occupied && seat.clientId === '') {
        Object.assign(seat, emptySeat(seat.slot));
      }
    }
    this.clearReady();
  }
}
