import {
  CORE_OVERLOAD_TICKS,
  HEROES,
  type HeroId,
  TICK_RATE,
  TURRETS,
  type TurretKind,
} from '@shared/constants';
import type { GameEvent, StageId } from '@shared/types';
import { HERO_ACT } from '@shared/types';
import type { StageArt } from '../assets';
import type { AudioEngine } from '../audio';
import {
  animationFrame,
  type BitmapFont,
  DEFAULT_STYLE,
  drawFrame,
  drawGlow,
  type Renderer,
  type SpriteAtlas,
  spriteSet,
} from '../render';
import type { LocalCue, MatchClient, MatchFrame, PredictedHit } from '../session';
import { BossVisuals } from './boss-visuals';
import { Camera, type CameraFocus, type CameraTarget } from './camera';
import { playAt, resetStyle, type ViewContext } from './context';
import { Effects } from './effects';
import { EnemyVisuals } from './enemy-visuals';
import { FieldVisuals } from './field-visuals';
import { HeroVisuals } from './hero-visuals';
import {
  type ReactionState,
  type ReactionTargets,
  reactToEvent,
  type ViewHooks,
} from './reactions';

const SKY_PARALLAX = 0.05;
const FAR_PARALLAX = 0.2;
const MID_PARALLAX = 0.5;
const CORE_LIGHT_HEIGHT = 44;

interface AmbientProfile {
  color: number;
  perSecond: number;
  velocityX: number;
  velocityY: number;
  size: number;
  life: number;
}

const AMBIENT: Record<StageId, AmbientProfile> = {
  meridian: { color: 0xffc890, perSecond: 9, velocityX: 14, velocityY: -4, size: 1.6, life: 3 },
  tern: { color: 0xe8f4ff, perSecond: 22, velocityX: -18, velocityY: 34, size: 1.5, life: 3.4 },
  deepwell: { color: 0x4dffc3, perSecond: 8, velocityX: 0, velocityY: -16, size: 1.8, life: 3 },
  skyhook: { color: 0xdfe8ff, perSecond: 12, velocityX: -90, velocityY: 6, size: 1.3, life: 1.6 },
  verdigris: { color: 0x7dffb0, perSecond: 10, velocityX: 6, velocityY: -8, size: 2, life: 3.6 },
  kiln: { color: 0xff7a2a, perSecond: 20, velocityX: 8, velocityY: -42, size: 1.8, life: 2.4 },
};

export interface SeatLabel {
  name: string;
  heroId: HeroId | null;
}

export interface BuildHighlight {
  socket: number;
  kind: TurretKind | null;
  level: number;
}

export interface ViewSettings {
  crt: number;
  bloom: number;
  shake: number;
  showDamageNumbers: boolean;
}

export interface FrameSize {
  baseWidth: number;
  baseHeight: number;
  pixelScale: number;
}

export class GameView {
  readonly camera = new Camera();
  private readonly renderer: Renderer;
  private readonly atlas: SpriteAtlas;
  private readonly font: BitmapFont;
  private readonly audio: AudioEngine;
  private readonly effects = new Effects();
  private readonly heroes = new HeroVisuals();
  private readonly enemies = new EnemyVisuals();
  private readonly field = new FieldVisuals();
  private readonly boss = new BossVisuals();
  private readonly hooks: ViewHooks;
  private readonly state: ReactionState = {
    coreFlash: 0,
    screenFlash: 0,
    bossFocus: 0,
    bossX: 0,
    bossY: 0,
    overloadClock: 0,
    duckClock: 0,
  };
  private match: MatchClient | null = null;
  private art: StageArt | null = null;
  private seats: SeatLabel[] = [];
  private context: ViewContext | null = null;
  private time = 0;
  private ambientDebt = 0;
  private lastFrame: MatchFrame | null = null;
  private outputScale = 1;

  constructor(
    renderer: Renderer,
    atlas: SpriteAtlas,
    font: BitmapFont,
    audio: AudioEngine,
    hooks: ViewHooks,
  ) {
    this.renderer = renderer;
    this.atlas = atlas;
    this.font = font;
    this.audio = audio;
    this.hooks = hooks;
  }

  setMatch(match: MatchClient | null, art: StageArt | null, seats: SeatLabel[]): void {
    this.match = match;
    this.art = art;
    this.seats = seats;
    this.lastFrame = null;
    this.effects.setStage(match ? match.stage : null);
    this.enemies.clear();
    this.field.clear();
    this.boss.reset();
    this.camera.reset();
    this.state.coreFlash = 0;
    this.state.screenFlash = 0;
    this.state.bossFocus = 0;
    this.state.overloadClock = 0;
    this.state.duckClock = 0;
    this.context = match
      ? {
          renderer: this.renderer,
          atlas: this.atlas,
          font: this.font,
          effects: this.effects,
          camera: this.camera,
          audio: this.audio,
          stage: match.stage,
          stageDef: match.stageDef,
          time: this.time,
          delta: 0,
          style: { ...DEFAULT_STYLE },
        }
      : null;
  }

  setSeats(seats: SeatLabel[]): void {
    this.seats = seats;
  }

  worldToScreen(x: number, y: number): { x: number; y: number } {
    const view = this.camera.view;
    return { x: (x - view.left) * this.outputScale, y: (y - view.top) * this.outputScale };
  }

  screenToWorld(x: number, y: number): { x: number; y: number } {
    const view = this.camera.view;
    return { x: view.left + x / this.outputScale, y: view.top + y / this.outputScale };
  }

  socketAt(worldX: number, worldY: number, radius: number): number {
    const match = this.match;
    if (!match) {
      return -1;
    }
    let best = -1;
    let bestDistance = radius * radius;
    match.stageDef.sockets.forEach((socket, index) => {
      const distance = (socket.x - worldX) ** 2 + (socket.y - worldY) ** 2;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    });
    return best;
  }

  straggleMask(slot: number, baseWidth: number): -1 | 0 | 1 {
    const frame = this.lastFrame;
    const match = this.match;
    if (!frame || !match || match.localSlots.length < 2) {
      return 0;
    }
    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    for (const local of match.localSlots) {
      const hero = frame.heroes[local];
      if (hero.active) {
        minX = Math.min(minX, hero.x);
        maxX = Math.max(maxX, hero.x);
      }
    }
    const limit = baseWidth * this.camera.maxZoom - 70;
    const hero = frame.heroes[slot];
    if (maxX - minX < limit) {
      return 0;
    }
    if (hero.x <= minX) {
      return -1;
    }
    if (hero.x >= maxX) {
      return 1;
    }
    return 0;
  }

  applyEvents(events: GameEvent[]): void {
    const context = this.context;
    const match = this.match;
    if (!context || !match) {
      return;
    }
    const targets = this.reactionTargets(match);
    for (const event of events) {
      reactToEvent(context, targets, event);
    }
  }

  applyCues(cues: LocalCue[]): void {
    const context = this.context;
    if (!context) {
      return;
    }
    for (const cue of cues) {
      const heroId = this.seats[cue.slot]?.heroId;
      if (heroId) {
        this.heroes.cue(context, cue.slot, heroId, cue.cue, cue.x, cue.y, cue.facing, true);
      }
    }
  }

  applyPredictedHits(hits: PredictedHit[]): void {
    const context = this.context;
    if (!context) {
      return;
    }
    for (const hit of hits) {
      this.enemies.hit(hit.enemyId, context.time, hit.heavy, hit.dir);
      this.effects.sparks(
        hit.x,
        hit.y,
        hit.heavy ? 11 : 5,
        0xfff0b0,
        hit.heavy ? 200 : 130,
        hit.dir,
        1.1,
      );
      this.effects.flash(hit.x, hit.y, hit.heavy ? 64 : 40, 0xfff0b0, hit.heavy ? 0.8 : 0.45, 0.08);
      playAt(context, hit.heavy ? 'slashHitHeavy' : 'slashHit', hit.x);
      this.heroes.freeze(hit.slot, hit.heavy ? 0.1 : 0.06);
      this.camera.addShake(hit.heavy ? 0.3 : 0.1);
      this.hooks.rumble(hit.slot, hit.heavy ? 0.8 : 0.4, hit.heavy ? 120 : 60);
    }
  }

  private reactionTargets(match: MatchClient): ReactionTargets {
    return {
      heroes: this.heroes,
      enemies: this.enemies,
      field: this.field,
      boss: this.boss,
      hooks: this.hooks,
      heroIds: this.seats.map((seat) => seat.heroId),
      isLocal: (slot) => match.isLocal(slot),
      consumeHitCredit: (slot, enemyId) => match.consumeHitCredit(slot, enemyId),
      enemyPosition: (id) => this.lastFrame?.enemies.find((enemy) => enemy.id === id) ?? null,
      state: this.state,
    };
  }

  renderIdle(size: FrameSize, deltaSeconds: number, settings: ViewSettings): void {
    this.time += deltaSeconds;
    this.renderer.begin({
      viewWidth: size.baseWidth,
      viewHeight: size.baseHeight,
      outputScale: size.pixelScale,
      cameraX: 0,
      cameraY: 0,
      time: this.time,
      ambient: 0x202838,
      ambientIntensity: 1,
      keyLight: 0xffffff,
      keyLightIntensity: 0,
      keyLightAngle: 0,
      backgroundLight: 0,
      darkness: 0,
      drain: 0,
      flash: 0,
      flashColor: 0xffffff,
      crt: settings.crt,
      bloom: settings.bloom,
    });
    this.renderer.render();
  }

  render(
    frame: MatchFrame,
    size: FrameSize,
    deltaSeconds: number,
    settings: ViewSettings,
    highlight: BuildHighlight | null,
  ): void {
    const context = this.context;
    const match = this.match;
    const art = this.art;
    if (!context || !match || !art) {
      this.renderIdle(size, deltaSeconds, settings);
      return;
    }
    this.time += deltaSeconds;
    this.lastFrame = frame;
    context.time = this.time;
    context.delta = deltaSeconds;
    const stage = match.stage;
    const def = match.stageDef;
    const palette = def.palette;
    const state = this.state;
    const latest = frame.latest;

    if (state.duckClock > 0) {
      state.duckClock -= deltaSeconds;
      if (state.duckClock <= 0) {
        this.audio.setMusicDucked(false);
      }
    }
    if (state.coreFlash > 0) {
      state.coreFlash -= deltaSeconds;
    }
    if (state.screenFlash > 0) {
      state.screenFlash -= deltaSeconds;
    }
    if (state.bossFocus > 0) {
      state.bossFocus -= deltaSeconds;
    }
    let darkness = 0;
    let drain = 0;
    if (latest.phase === 'coreDown') {
      const total = CORE_OVERLOAD_TICKS / TICK_RATE;
      state.overloadClock = Math.min(total, state.overloadClock + deltaSeconds);
      const progress = state.overloadClock / total;
      darkness = Math.max(0, Math.min(1, (progress - 0.3) / 0.25));
      drain = Math.max(0, Math.min(1, (progress - 0.35) / 0.4));
    }

    const targets: CameraTarget[] = [];
    const followSlots = match.localSlots.length > 0 ? match.localSlots : [0, 1, 2, 3];
    for (const slot of followSlots) {
      const hero = frame.heroes[slot];
      if (hero?.active) {
        targets.push({
          x: hero.x,
          y: hero.y - 20,
          facing: hero.act === HERO_ACT.down ? 0 : hero.facing,
        });
      }
    }
    let focus: CameraFocus | null = null;
    if (latest.phase === 'coreDown') {
      focus = { x: def.core.x, y: def.core.y - 60, weight: 0.85, zoom: 0.92 };
    } else if (state.bossFocus > 0) {
      const weight = Math.min(1, state.bossFocus) * 0.7;
      focus = { x: state.bossX, y: state.bossY - 30, weight, zoom: 0.92 };
    } else if (latest.phase === 'intro') {
      focus = { x: def.core.x, y: def.core.y - 60, weight: 0.5, zoom: 1 };
    }
    const view = this.camera.update(
      targets,
      focus,
      size.baseWidth,
      size.baseHeight,
      stage.width,
      stage.height,
      deltaSeconds,
      settings.shake,
    );
    this.outputScale = size.pixelScale / (view.width / size.baseWidth);

    const flash = Math.max(0, state.screenFlash) * 1.3;
    const renderer = this.renderer;
    renderer.begin({
      viewWidth: view.width,
      viewHeight: view.height,
      outputScale: (size.baseWidth * size.pixelScale) / view.width,
      cameraX: view.left,
      cameraY: view.top,
      time: this.time,
      ambient: palette.ambient,
      ambientIntensity: palette.ambientIntensity,
      keyLight: palette.keyLight,
      keyLightIntensity: palette.keyLightIntensity,
      keyLightAngle: palette.keyLightAngle,
      backgroundLight: 0.55,
      darkness,
      drain,
      flash: Math.min(0.85, flash),
      flashColor: 0xffffff,
      crt: settings.crt,
      bloom: settings.bloom,
    });

    const topMax = Math.max(0, stage.height - view.height);
    const groundView = def.core.y - topMax + 10;
    const skyScale = Math.max(1, (view.height / art.sky.height) * 1.02);
    renderer.addLayer(art.sky, view.left * SKY_PARALLAX, -view.top * 0.03, 0xffffff, 1, skyScale);
    const farBottom = groundView + (topMax - view.top) * FAR_PARALLAX;
    renderer.addLayer(
      art.far,
      view.left * FAR_PARALLAX,
      Math.round(farBottom - art.far.height),
      0xffffff,
      1,
    );
    renderer.addFog(
      palette.fogFar,
      palette.fogDensity * 0.55,
      0.2,
      0.85,
      this.time * 5 + view.left * 0.3,
      0,
    );
    const midBottom = groundView + (topMax - view.top) * MID_PARALLAX + 6;
    renderer.addLayer(
      art.mid,
      view.left * MID_PARALLAX,
      Math.round(midBottom - art.mid.height),
      0xc8c8d8,
      1,
    );
    renderer.addFog(
      palette.fogNear,
      palette.fogDensity * 0.4,
      0.5,
      1.05,
      this.time * 9 + view.left * 0.6,
      this.time * 2,
    );

    const style = resetStyle(context.style);
    style.glow = 0;
    renderer.world.quad(
      art.terrainAlbedo,
      art.terrainNormal,
      0,
      0,
      art.terrainAlbedo.width,
      art.terrainAlbedo.height,
      0,
      0,
      art.terrainAlbedo.width,
      art.terrainAlbedo.height,
      0,
      0,
      style,
    );
    this.drawProps(context, 'back');
    for (const light of def.lights) {
      const flicker =
        1 -
        light.flicker *
          (0.5 + 0.5 * Math.sin(this.time * 13 + light.x) * Math.sin(this.time * 7.1 + light.y));
      renderer.addLight(
        light.x,
        light.y,
        light.radius,
        light.color,
        light.intensity * flicker * (1 - darkness),
        30,
      );
    }

    if (latest.phase === 'bossWarning') {
      const alarm = Math.max(0, Math.sin(this.time * 9));
      renderer.addLight(view.left + 30, view.top + 40, 260, 0xff2a1a, alarm * 1.1, 40);
      renderer.addLight(view.left + view.width - 30, view.top + 40, 260, 0xff2a1a, alarm * 1.1, 40);
      renderer.addLight(def.core.x, def.core.y - 70, 220, 0xff2a1a, alarm * 0.7, 40);
    }
    const menuSocket = highlight ? highlight.socket : -1;
    let range = 0;
    if (highlight?.kind) {
      range = TURRETS[highlight.kind].levels[Math.max(0, highlight.level - 1)].range;
    }
    this.field.drawSockets(context, frame.turrets, menuSocket, range);
    this.field.drawTurrets(context, frame.turrets);
    this.drawCore(context, latest.coreHp / latest.coreMaxHp, latest.phase === 'coreDown', darkness);
    this.field.drawPickups(context, frame.pickups);
    this.effects.drawDecals(renderer);
    this.boss.draw(context, frame.boss);
    this.enemies.draw(context, frame.enemies);
    for (const hero of frame.heroes) {
      const derived = match.derived[hero.slot];
      if (!hero.active || !derived) {
        continue;
      }
      const seat = this.seats[hero.slot];
      const label = seat && seat.name.length > 0 ? seat.name : `P${hero.slot + 1}`;
      let crowd = 0;
      for (const other of frame.heroes) {
        const near = Math.abs(other.x - hero.x) < 44 && Math.abs(other.y - hero.y) < 20;
        if (other.active && other.slot < hero.slot && near) {
          crowd += 1;
        }
      }
      this.heroes.draw(context, hero, derived, label, match.isLocal(hero.slot), crowd * 14);
    }
    this.drawProps(context, 'front');
    this.field.drawHazards(context, frame.hazards);
    this.field.drawShots(
      context,
      frame.shots,
      this.seats.map((seat) => (seat.heroId ? HEROES[seat.heroId].color : 0xfff2a0)),
    );
    this.spawnAmbient(context, deltaSeconds, def.id);
    this.effects.update(deltaSeconds);
    this.effects.draw(
      renderer,
      this.atlas,
      this.font,
      spriteSet(this.atlas, 'fx-explosion')?.frames ?? [],
      settings.showDamageNumbers,
    );
    renderer.render();
  }

  private drawProps(context: ViewContext, layer: 'back' | 'front'): void {
    const set = spriteSet(this.atlas, `props-${context.stageDef.id}`);
    if (!set) {
      return;
    }
    for (const prop of context.stageDef.props) {
      if (prop.layer !== layer) {
        continue;
      }
      const frame = animationFrame(set, prop.sprite, 0, prop.sprite);
      if (!frame) {
        continue;
      }
      const style = resetStyle(context.style);
      style.flipX = prop.flip === true;
      style.color = layer === 'back' ? 0xb8bccc : 0xffffff;
      style.glow = 0.4;
      drawFrame(this.renderer.world, this.atlas, frame, prop.x, prop.y, style);
    }
  }

  private drawCore(context: ViewContext, health: number, lost: boolean, darkness: number): void {
    const def = context.stageDef;
    const set = spriteSet(this.atlas, 'core');
    const centerX = def.core.x;
    const centerY = def.core.y - CORE_LIGHT_HEIGHT;
    const overload = lost ? this.state.overloadClock : 0;
    const dead = lost && overload > 1.6;
    const name = dead
      ? 'coreDead'
      : health > 0.66
        ? 'coreHealthy'
        : health > 0.33
          ? 'coreDamaged'
          : 'coreCritical';
    const unstable = 1 - health;
    const dip =
      Math.sin(this.time * 31) * Math.sin(this.time * 12.7) > 1 - unstable * 0.9 ? 0.35 : 1;
    const frame = set ? animationFrame(set, name, 0, 'coreHealthy') : null;
    if (frame) {
      const style = resetStyle(context.style);
      style.flash =
        this.state.coreFlash > 0 ? 0.7 : lost && !dead ? 0.5 + 0.5 * Math.sin(this.time * 40) : 0;
      style.glow = dead ? 0 : 0.2 + health * 0.6 * dip;
      const jitter = lost && !dead ? Math.round(Math.sin(this.time * 90) * 2) : 0;
      drawFrame(this.renderer.world, this.atlas, frame, def.core.x + jitter, def.core.y, style);
    }
    if (dead) {
      return;
    }
    const color = lost ? 0xffffff : health > 0.33 ? 0xffd98a : 0xff7a4a;
    const surge = lost ? 1 + overload * 2.4 : 1;
    const intensity = (0.45 + health * 0.75) * dip * surge;
    this.renderer.addLight(
      centerX,
      centerY,
      150 + (lost ? overload * 120 : 0),
      color,
      intensity,
      34,
    );
    drawGlow(
      this.renderer.fx,
      this.renderer.textures,
      centerX,
      centerY,
      22 * surge,
      color,
      0.35 * dip + (lost ? 0.4 : 0),
      2.4,
    );
    if (this.state.coreFlash > 0) {
      this.renderer.addLight(
        centerX,
        centerY,
        190,
        0xff3b30,
        1.6 * (this.state.coreFlash / 0.3),
        30,
      );
    }
    if (health < 0.5 && Math.random() < unstable * 0.25 * (1 - darkness)) {
      this.effects.sparks(
        centerX + (Math.random() * 2 - 1) * 18,
        centerY + (Math.random() * 2 - 1) * 20,
        2,
        0xffe08a,
        120,
      );
    }
    if (lost && Math.random() < 0.6) {
      this.effects.sparks(
        centerX + (Math.random() * 2 - 1) * 24,
        centerY + (Math.random() * 2 - 1) * 26,
        4,
        0xffffff,
        220,
      );
      if (overload > 1.45 && overload < 1.6) {
        this.effects.explosion(
          centerX,
          centerY,
          60,
          0xffffff,
          spriteSet(this.atlas, 'scrap')?.frames ?? [],
        );
        this.state.screenFlash = 0.6;
        this.camera.addShake(1);
      }
    }
  }

  private spawnAmbient(context: ViewContext, deltaSeconds: number, stageId: StageId): void {
    const profile = AMBIENT[stageId];
    const view = this.camera.view;
    this.ambientDebt += profile.perSecond * deltaSeconds;
    while (this.ambientDebt >= 1) {
      this.ambientDebt -= 1;
      context.effects.mote(
        view.left + Math.random() * view.width,
        view.top + Math.random() * view.height,
        profile.velocityX * (0.6 + Math.random() * 0.8),
        profile.velocityY * (0.6 + Math.random() * 0.8),
        profile.life * (0.6 + Math.random() * 0.6),
        profile.color,
        profile.size,
      );
    }
  }
}
