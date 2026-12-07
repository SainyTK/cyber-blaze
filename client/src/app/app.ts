import { effect } from '@preact/signals';
import { TICK_RATE } from '@shared/constants';
import { STAGES } from '@shared/stages';
import type {
  ClientMessage,
  HeroLoadout,
  HeroState,
  RoomState,
  Snapshot,
  StageDef,
} from '@shared/types';
import { BUTTON } from '@shared/types';
import { disposeStageArt, loadSpriteAtlas, loadStageArt, type StageArt } from '../assets';
import { type AudioEngine, type ChargeElement, createAudioEngine, type MusicId } from '../audio';
import { input } from '../input';
import { createBitmapFont, Renderer } from '../render';
import { copyText } from '../services/clipboard';
import {
  GuestTransport,
  HostTransport,
  type LocalSeat,
  LoopbackTransport,
  MatchClient,
  type RoomTransport,
  type TransportHandlers,
} from '../session';
import {
  announcement,
  audioUnlocked,
  bindActions,
  boot,
  connection,
  localClientId,
  localSlots,
  overlay,
  playerNames,
  room,
  screen,
  toasts,
  video,
  volumes,
} from '../store';
import type { AnnouncementKind, AppActions, Overlay } from '../types/app';
import { GameView, type SeatLabel } from '../view';
import { BuildController } from './build-controller';
import { clearHud, publishHud } from './hud';
import { loadSettings, saveSettings } from './settings';
import { type CanvasLayout, layoutCanvas } from './viewport';

const MAX_TICKS_PER_FRAME = 5;
const HUD_INTERVAL_FRAMES = 4;
const SLOW_MOTION_SCALE = 0.3;
const TOAST_SECONDS = 2.4;
const FONT_FAMILY = 'Silkscreen';
const OVERLAY_SETTLE_MS = 200;
const RANK_JINGLE_MS = 6000;
const UNLOCK_ATTEMPT_LIMIT = 6;
const ACTIVATION_EVENTS = ['pointerup', 'touchend', 'click', 'keydown'] as const;
const TAP_MAX_MOVE = 14;
const TAP_MAX_MS = 320;
const TAP_THROUGH_SELECTOR = '.touch-stick';

const UI_SOUND = {
  move: 'uiMove',
  select: 'uiSelect',
  back: 'uiBack',
  ready: 'uiReady',
  denied: 'uiDenied',
} as const;

export class App {
  private readonly canvas: HTMLCanvasElement;
  private readonly audio: AudioEngine = createAudioEngine();
  private renderer: Renderer | null = null;
  private view: GameView | null = null;
  private transport: RoomTransport | null = null;
  private match: MatchClient | null = null;
  private matchId = -1;
  private stageArt: StageArt | null = null;
  private artToken = 0;
  private layout: CanvasLayout = {
    baseWidth: 480,
    baseHeight: 270,
    pixelScale: 1,
    cssLeft: 0,
    cssTop: 0,
    cssScale: 1,
  };
  private readonly builds: BuildController;
  private accumulator = 0;
  private lastTime = 0;
  private frameCount = 0;
  private hitStopFrames = 0;
  private slowMotion = 0;
  private announcementId = 0;
  private announcementTimer = 0;
  private toastId = 0;
  private pendingRoomCode: string | null = null;
  private pendingMusic: MusicId | null = null;
  private overlayChangedAt = 0;
  private audioWanted = false;
  private unlockAttempts = 0;
  private readonly taps = new Map<number, { x: number; y: number; time: number }>();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.builds = new BuildController(
      (localIndex, command) => this.send({ type: 'build', localIndex, command }),
      (sound) => this.audio.playSfx(UI_SOUND[sound]),
    );
  }

  async start(): Promise<void> {
    loadSettings();
    bindActions(this.actions());
    this.audio.setVolumes(volumes.value);
    this.pendingRoomCode = new URLSearchParams(window.location.search).get('room');
    input.attach();
    input.onFirstGesture(() => this.unlockAudio());
    for (const type of ACTIVATION_EVENTS) {
      window.addEventListener(type, () => this.retryUnlock(), true);
    }
    effect(() => {
      input.setGameplayEnabled(screen.value === 'game' && overlay.value === 'none');
    });
    window.addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.audio.suspend();
      } else {
        this.audio.resume();
        this.lastTime = performance.now();
      }
    });
    this.canvas.addEventListener('pointermove', (event) => this.pointerMove(event));
    this.canvas.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse') {
        this.pointerDown(event);
      }
    });
    window.addEventListener('pointerdown', (event) => this.touchStart(event), true);
    window.addEventListener('pointerup', (event) => this.touchEnd(event), true);
    this.canvas.addEventListener('pointerleave', () => {
      this.builds.hoverSocket = -1;
    });
    try {
      boot.value = { progress: 0.05, label: 'Starting renderer', failed: false };
      const renderer = new Renderer(this.canvas);
      this.renderer = renderer;
      this.resize();
      const atlas = await loadSpriteAtlas(renderer, (fraction) => {
        boot.value = { progress: 0.1 + fraction * 0.75, label: 'Loading sprites', failed: false };
      });
      boot.value = { progress: 0.9, label: 'Loading fonts', failed: false };
      const font = await createBitmapFont(renderer.gl, FONT_FAMILY);
      this.view = new GameView(renderer, atlas, font, this.audio, {
        announce: (kind, title, subtitle, seconds) => this.announce(kind, title, subtitle, seconds),
        toast: (text) => this.toast(text),
        hitStop: (frames) => this.requestHitStop(frames),
        slowMotion: (seconds) => {
          this.slowMotion = Math.max(this.slowMotion, seconds);
        },
        music: (track) => this.audio.playMusic(track, 0.6),
        rumble: (slot, strength, milliseconds) => this.rumble(slot, strength, milliseconds),
      });
      boot.value = { progress: 1, label: 'Ready', failed: false };
    } catch (error) {
      console.error(error);
      boot.value = {
        progress: 0,
        label: error instanceof Error ? error.message : 'Could not start the game',
        failed: true,
      };
      return;
    }
    this.lastTime = performance.now();
    requestAnimationFrame((now) => this.frame(now));
  }

  private resize(): void {
    this.layout = layoutCanvas(this.canvas);
  }

  private unlockAudio(): void {
    this.audioWanted = true;
    this.tryUnlock();
  }

  private retryUnlock(): void {
    if (this.audioWanted && this.unlockAttempts < UNLOCK_ATTEMPT_LIMIT) {
      this.tryUnlock();
    }
  }

  private tryUnlock(): void {
    const activation = navigator.userActivation;
    if (activation && !activation.isActive) {
      return;
    }
    this.unlockAttempts += 1;
    this.audio.unlock();
    audioUnlocked.value = true;
    if (this.pendingMusic) {
      this.audio.playMusic(this.pendingMusic, 0.4);
      this.pendingMusic = null;
    }
  }

  private music(track: MusicId | null): void {
    this.pendingMusic = track;
    this.audio.playMusic(track, 0.6);
  }

  private requestHitStop(frames: number): void {
    const transport = this.transport;
    if (transport?.pausable && localSlots.value.length === 1) {
      this.hitStopFrames = Math.max(this.hitStopFrames, frames);
    }
  }

  private rumble(slot: number, strength: number, milliseconds: number): void {
    const state = room.value;
    const seat = state?.seats[slot];
    if (seat && seat.clientId === localClientId.value) {
      input.rumble(seat.localIndex, strength, milliseconds);
    }
  }

  private announce(kind: AnnouncementKind, title: string, subtitle: string, seconds: number): void {
    this.announcementId += 1;
    announcement.value = { id: this.announcementId, kind, title, subtitle, seconds };
    window.clearTimeout(this.announcementTimer);
    const id = this.announcementId;
    this.announcementTimer = window.setTimeout(
      () => {
        if (announcement.value?.id === id) {
          announcement.value = null;
        }
      },
      seconds * 1000 + 250,
    );
  }

  private toast(text: string): void {
    this.toastId += 1;
    const id = this.toastId;
    toasts.value = [...toasts.value.slice(-2), { id, text, tone: 'warn' }];
    window.setTimeout(() => {
      toasts.value = toasts.value.filter((toast) => toast.id !== id);
    }, TOAST_SECONDS * 1000);
  }

  private send(message: ClientMessage): void {
    this.transport?.send(message);
  }

  private localPlayers(count: number): { name: string }[] {
    return playerNames.value.slice(0, count).map((name) => ({ name }));
  }

  private handlers(): TransportHandlers {
    return {
      onWelcome: (clientId) => {
        localClientId.value = clientId;
      },
      onRoomState: (state) => this.applyRoomState(state),
      onSnapshot: (snapshot) => this.applySnapshot(snapshot),
      onError: (_code, message) => {
        if (message) {
          this.toast(message.toUpperCase());
        }
        this.audio.playSfx('uiDenied');
      },
      onStatus: (status, message) => {
        connection.value = { ...connection.value, status, message };
        if (status === 'failed') {
          this.endSession();
          screen.value = 'title';
        }
      },
      onPing: (milliseconds) => {
        connection.value = { ...connection.value, pingMs: Math.round(milliseconds) };
      },
    };
  }

  private endSession(): void {
    this.transport?.close();
    this.transport = null;
    this.match = null;
    this.matchId = -1;
    this.view?.setMatch(null, null, []);
    this.builds.close();
    room.value = null;
    localSlots.value = [];
    clearHud();
    announcement.value = null;
    this.audio.setAmbience(null);
    for (let slot = 0; slot < 4; slot += 1) {
      this.audio.setCharge(slot, 0, 'none');
    }
  }

  private seatLabels(state: RoomState): SeatLabel[] {
    return state.seats.map((seat) => ({
      name: seat.occupied ? seat.name : '',
      heroId: seat.heroId,
    }));
  }

  private applyRoomState(state: RoomState): void {
    const previous = room.value;
    room.value = state;
    const mine = state.seats.filter(
      (seat) => seat.occupied && seat.clientId === localClientId.value,
    );
    localSlots.value = mine.map((seat) => seat.slot);
    if (connection.value.mode === 'online') {
      const shareUrl = `${window.location.origin}/?room=${state.code}`;
      if (connection.value.shareUrl !== shareUrl) {
        connection.value = { ...connection.value, shareUrl };
      }
    }
    if (state.phase === 'playing') {
      if (state.matchId !== this.matchId) {
        this.beginMatch(
          state,
          mine.map((seat) => ({ slot: seat.slot, localIndex: seat.localIndex })),
        );
      } else if (this.match) {
        for (const seat of state.seats) {
          if (seat.occupied && seat.heroId) {
            this.match.setLoadout(seat.slot, {
              heroId: seat.heroId,
              chip: seat.chip,
              ranks: seat.ranks,
            });
          }
        }
        this.view?.setSeats(this.seatLabels(state));
      }
      return;
    }
    if (previous?.phase === 'playing' || this.match) {
      this.match = null;
      this.builds.close();
      clearHud();
      this.audio.setAmbience(null);
      for (let slot = 0; slot < 4; slot += 1) {
        this.audio.setCharge(slot, 0, 'none');
      }
    }
    if (state.phase === 'lobby') {
      if (screen.value !== 'lobby') {
        screen.value = 'lobby';
        this.music('lobby');
      }
    } else if (state.phase === 'debrief') {
      if (screen.value !== 'debrief') {
        screen.value = 'debrief';
        this.music('rank');
        window.setTimeout(() => {
          if (screen.value === 'debrief') {
            this.music('lobby');
          }
        }, RANK_JINGLE_MS);
      }
    } else if (state.phase === 'failed') {
      if (screen.value !== 'failed') {
        screen.value = 'failed';
        this.music('gameOver');
      }
    } else if (state.phase === 'ending' && screen.value !== 'ending') {
      screen.value = 'ending';
      this.music('title');
    }
  }

  private beginMatch(state: RoomState, seats: LocalSeat[]): void {
    const transport = this.transport;
    const stage: StageDef | undefined = STAGES[state.stageIndex];
    if (!transport || !stage) {
      return;
    }
    this.matchId = state.matchId;
    const loadouts: (HeroLoadout | null)[] = state.seats.map((seat) =>
      seat.occupied && seat.heroId
        ? { heroId: seat.heroId, chip: seat.chip, ranks: seat.ranks }
        : null,
    );
    const match = new MatchClient(stage, loadouts, seats, transport);
    this.match = match;
    this.accumulator = 0;
    this.slowMotion = 0;
    this.hitStopFrames = 0;
    this.builds.close();
    overlay.value = 'none';
    screen.value = 'game';
    this.view?.setMatch(null, null, []);
    this.music(stage.musicTrack as MusicId);
    this.audio.setAmbience(stage.id);
    this.announce('stageIntro', stage.name, stage.subtitle, 3.6);
    const token = ++this.artToken;
    const renderer = this.renderer;
    if (!renderer) {
      return;
    }
    const cached =
      this.stageArt && this.stageArt.stageId === stage.id
        ? Promise.resolve(this.stageArt)
        : loadStageArt(renderer, stage);
    cached
      .then((art) => {
        if (token !== this.artToken) {
          if (art !== this.stageArt) {
            disposeStageArt(renderer, art);
          }
          return;
        }
        if (this.stageArt && this.stageArt !== art) {
          disposeStageArt(renderer, this.stageArt);
        }
        this.stageArt = art;
        if (this.match === match) {
          this.view?.setMatch(match, art, this.seatLabels(state));
        }
      })
      .catch((error: unknown) => {
        console.error(error);
        this.toast('COULD NOT LOAD STAGE ART');
      });
  }

  private applySnapshot(snapshot: Snapshot): void {
    this.match?.receiveSnapshot(snapshot);
  }

  private sampleButtons(localIndex: number, slot: number, _hero: HeroState | null): number {
    const sample = input.sample(localIndex);
    let buttons = sample.buttons;
    if (this.builds.openFor === localIndex) {
      return 0;
    }
    const view = this.view;
    if (view) {
      const pull = view.straggleMask(slot, this.layout.baseWidth);
      if (pull === -1) {
        buttons &= ~BUTTON.left;
      } else if (pull === 1) {
        buttons &= ~BUTTON.right;
      }
    }
    return buttons;
  }

  private processPlayers(): void {
    const match = this.match;
    const view = this.view;
    const state = room.value;
    if (!match || !view || !state) {
      return;
    }
    const frame = match.buildFrame(0);
    for (const seat of state.seats) {
      if (!seat.occupied || seat.clientId !== localClientId.value) {
        continue;
      }
      const intents = input.drainIntents(seat.localIndex);
      if (intents.includes('pause')) {
        const settled = performance.now() - this.overlayChangedAt > OVERLAY_SETTLE_MS;
        if (overlay.value === 'none' && settled) {
          this.setOverlay('pause');
        } else if (overlay.value === 'pause' && !intents.includes('back')) {
          this.setOverlay('none');
        }
      }
      if (!frame || overlay.value !== 'none') {
        continue;
      }
      this.builds.handlePlayer(
        seat.localIndex,
        seat.slot,
        frame.heroes[seat.slot] ?? null,
        input.sample(seat.localIndex),
        intents,
        frame,
        match.stageDef,
      );
    }
  }

  private frame(now: number): void {
    requestAnimationFrame((next) => this.frame(next));
    const view = this.view;
    if (!view) {
      return;
    }
    const delta = Math.min(0.1, Math.max(0, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.frameCount += 1;
    input.update();
    const match = this.match;
    const transport = this.transport;
    const paused = overlay.value === 'pause' && transport?.pausable === true;
    let scale = 1;
    if (this.slowMotion > 0) {
      this.slowMotion -= delta;
      scale = SLOW_MOTION_SCALE;
    }
    if (this.hitStopFrames > 0) {
      this.hitStopFrames -= 1;
      scale = 0;
    }
    if (paused) {
      scale = 0;
    }
    if (screen.value === 'game') {
      this.processPlayers();
    }
    this.accumulator += delta * TICK_RATE * scale;
    let ticks = 0;
    while (this.accumulator >= 1 && ticks < MAX_TICKS_PER_FRAME) {
      this.accumulator -= 1;
      ticks += 1;
      if (match && screen.value === 'game') {
        match.tick((localIndex, slot, hero) => this.sampleButtons(localIndex, slot, hero));
      }
      transport?.tick();
    }
    if (this.accumulator > MAX_TICKS_PER_FRAME) {
      this.accumulator = 0;
    }
    const settings = video.value;
    const size = this.layout;
    const frame =
      match && screen.value === 'game' ? match.buildFrame(Math.min(1, this.accumulator)) : null;
    if (!frame || !match) {
      view.renderIdle(size, delta, settings);
      return;
    }
    view.applyCues(match.drainCues());
    view.applyPredictedHits(match.drainPredictedHits());
    view.applyEvents(match.drainEvents(Math.min(1, this.accumulator)));
    const highlight = this.builds.refresh(frame, match, view, this.layout.cssScale);
    this.updateCharge(frame.heroes, match);
    const state = room.value;
    if (state && this.frameCount % HUD_INTERVAL_FRAMES === 0) {
      publishHud(frame, match, state, localClientId.value);
    }
    view.render(frame, size, delta * scale, settings, highlight);
  }

  private updateCharge(heroes: HeroState[], match: MatchClient): void {
    for (const hero of heroes) {
      const derived = match.derived[hero.slot];
      if (!derived || !hero.active || !match.isLocal(hero.slot)) {
        continue;
      }
      let progress = 0;
      if (hero.charge >= 8) {
        progress =
          hero.charge < derived.chargeLevel1Ticks
            ? hero.charge / derived.chargeLevel1Ticks
            : Math.min(
                2,
                1 +
                  (hero.charge - derived.chargeLevel1Ticks) /
                    (derived.chargeLevel2Ticks - derived.chargeLevel1Ticks),
              );
      }
      this.audio.setCharge(hero.slot, progress, derived.loadout.chip as ChargeElement);
    }
  }

  private canvasPoint(event: PointerEvent): { x: number; y: number } {
    const bounds = this.canvas.getBoundingClientRect();
    const scale = this.canvas.width / Math.max(1, bounds.width);
    return { x: (event.clientX - bounds.left) * scale, y: (event.clientY - bounds.top) * scale };
  }

  private pointerMove(event: PointerEvent): void {
    if (!this.view || !this.match || event.pointerType !== 'mouse') {
      return;
    }
    const point = this.canvasPoint(event);
    this.builds.pointerMove(this.view, point.x, point.y);
  }

  private touchStart(event: PointerEvent): void {
    if (event.pointerType === 'mouse') {
      return;
    }
    this.taps.set(event.pointerId, { x: event.clientX, y: event.clientY, time: performance.now() });
  }

  private touchEnd(event: PointerEvent): void {
    const start = this.taps.get(event.pointerId);
    this.taps.delete(event.pointerId);
    if (!start || event.pointerType === 'mouse') {
      return;
    }
    const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y);
    const target = event.target;
    const onPlayfield =
      target === this.canvas ||
      (target instanceof Element && target.closest(TAP_THROUGH_SELECTOR) !== null);
    if (moved <= TAP_MAX_MOVE && performance.now() - start.time <= TAP_MAX_MS && onPlayfield) {
      this.pointerDown(event);
    }
  }

  private pointerDown(event: PointerEvent): void {
    const state = room.value;
    if (
      !this.view ||
      !this.match ||
      !state ||
      screen.value !== 'game' ||
      overlay.value !== 'none'
    ) {
      return;
    }
    const assignments = input.assignments.value;
    const wanted = event.pointerType === 'mouse' ? 'keyboard1' : 'touch';
    let localIndex = assignments.indexOf(wanted);
    if (localIndex < 0) {
      localIndex = 0;
    }
    const seat = state.seats.find(
      (candidate) =>
        candidate.occupied &&
        candidate.clientId === localClientId.value &&
        candidate.localIndex === localIndex,
    );
    if (!seat) {
      return;
    }
    const point = this.canvasPoint(event);
    this.builds.pointerDown(this.view, point.x, point.y, seat.localIndex, seat.slot);
  }

  private setOverlay(next: Overlay): void {
    overlay.value = next;
    this.overlayChangedAt = performance.now();
    if (next !== 'none') {
      this.builds.close();
    }
  }

  private actions(): AppActions {
    return {
      unlockAudio: () => this.unlockAudio(),
      playUiSound: (sound) => this.audio.playSfx(UI_SOUND[sound]),
      goToTitle: () => {
        this.endSession();
        screen.value = 'title';
        this.music('title');
        if (this.pendingRoomCode) {
          const code = this.pendingRoomCode;
          this.pendingRoomCode = null;
          this.goOnline(code);
        }
      },
      startOffline: () => {
        this.endSession();
        connection.value = {
          mode: 'offline',
          status: 'connected',
          message: '',
          pingMs: 0,
          shareUrl: '',
        };
        this.transport = new LoopbackTransport(this.localPlayers(1), this.handlers());
      },
      createOnlineRoom: () => this.goOnline(null),
      joinOnlineRoom: (code) => this.goOnline(code.trim().toUpperCase()),
      leaveRoom: () => {
        this.endSession();
        window.history.replaceState(null, '', window.location.pathname);
        screen.value = 'title';
        this.music('title');
      },
      addLocalPlayer: () => {
        const count = localSlots.value.length;
        this.send({
          type: 'addLocalPlayer',
          name: playerNames.value[count] ?? `PLAYER ${count + 1}`,
        });
      },
      removeLocalPlayer: (localIndex) => this.send({ type: 'removeLocalPlayer', localIndex }),
      setPlayerName: (localIndex, name) => {
        const names = [...playerNames.value];
        names[localIndex] = name;
        playerNames.value = names;
        saveSettings();
        this.send({ type: 'setName', localIndex, name });
      },
      pickHero: (localIndex, heroId) => this.send({ type: 'pickHero', localIndex, heroId }),
      setReady: (localIndex, ready) => this.send({ type: 'setReady', localIndex, ready }),
      setChip: (localIndex, chip) => this.send({ type: 'setChip', localIndex, chip }),
      buyUpgrade: (localIndex, track) => this.send({ type: 'buyUpgrade', localIndex, track }),
      selectStage: (stageIndex) => this.send({ type: 'selectStage', stageIndex }),
      openBuildMenu: (localIndex, socket) => {
        const seat = room.value?.seats.find(
          (candidate) =>
            candidate.occupied &&
            candidate.clientId === localClientId.value &&
            candidate.localIndex === localIndex,
        );
        if (seat) {
          this.builds.open(localIndex, seat.slot, socket, true);
        }
      },
      closeBuildMenu: () => this.builds.close(),
      buildTurret: (kind) => this.builds.chooseKind(kind),
      upgradeTurret: () => this.builds.upgrade(),
      sellTurret: () => this.builds.sell(),
      setOverlay: (next) => this.setOverlay(next),
      setVolumes: (next) => {
        volumes.value = next;
        this.audio.setVolumes(next);
        saveSettings();
      },
      setVideo: (next) => {
        video.value = next;
        saveSettings();
      },
      copyShareLink: () => {
        copyText(connection.value.shareUrl).then((copied) => {
          this.toast(copied ? 'LINK COPIED' : 'COPY FAILED');
        });
      },
    };
  }

  private goOnline(code: string | null): void {
    this.endSession();
    connection.value = {
      mode: 'online',
      status: 'connecting',
      message: '',
      pingMs: 0,
      shareUrl: '',
    };
    const players = this.localPlayers(1);
    this.transport = code
      ? new GuestTransport(code, players, this.handlers())
      : new HostTransport(players, this.handlers());
  }
}
