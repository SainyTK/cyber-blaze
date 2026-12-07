import { ELEMENT_COLOR, TURRET_BUILD_TICKS, TURRETS } from '@shared/constants';
import { type LanePosition, lanePosition, mountNormal, turretPivot } from '@shared/sim';
import type {
  AtlasFrame,
  HazardView,
  PickupView,
  ShotKind,
  ShotView,
  SocketMount,
  TurretView,
} from '@shared/types';
import {
  animationFrame,
  drawCircle,
  drawFrame,
  drawGlow,
  drawRect,
  drawRing,
  drawSegment,
  drawStreak,
  spriteSet,
} from '../render';
import { playAt, resetStyle, type ViewContext } from './context';

const POD_PHASE = 0.3;
const UNFOLD_PHASE = 0.78;
const BARRIER_HEIGHT = 46;
const scratchLane: LanePosition = { x: 0, y: 0, dirX: 1, dirY: 0, angle: 0, link: 'walk' };

interface TurretVisual {
  landed: boolean;
  unfolded: boolean;
  recoil: number;
  barrierFlash: number;
}

interface TrackedShot {
  x: number;
  y: number;
  kind: ShotKind;
  color: number;
}

function mountRotation(mount: SocketMount): number {
  switch (mount) {
    case 'floor':
      return 0;
    case 'ceiling':
      return Math.PI;
    case 'wallLeft':
      return Math.PI / 2;
    case 'wallRight':
      return -Math.PI / 2;
  }
}

function shotColor(shot: ShotView): number {
  if (shot.element !== 'none') {
    return ELEMENT_COLOR[shot.element];
  }
  switch (shot.kind) {
    case 'pulse':
      return 0x5fe8ff;
    case 'rifle':
      return 0xff5040;
    case 'sniper':
      return 0xff2a6d;
    case 'bossOrb':
      return 0xff6a3a;
    case 'mortar':
    case 'grenade':
      return 0xffb347;
    default:
      return 0xfff2a0;
  }
}

export class FieldVisuals {
  private readonly turretVisuals = new Map<number, TurretVisual>();
  private tracked = new Map<number, TrackedShot>();
  private spare = new Map<number, TrackedShot>();

  clear(): void {
    this.turretVisuals.clear();
    this.tracked.clear();
  }

  forget(socket: number): void {
    this.turretVisuals.delete(socket);
  }

  private part(
    context: ViewContext,
    frame: AtlasFrame,
    x: number,
    y: number,
    pivotX: number,
    pivotY: number,
    rotation: number,
    scaleX: number,
    scaleY: number,
    tint: number,
    glow: number,
    flash: number,
  ): void {
    const page = context.atlas.pages[frame.page];
    if (!page) {
      return;
    }
    const style = resetStyle(context.style);
    style.rotation = rotation;
    style.color = tint;
    style.glow = glow;
    style.flash = flash;
    context.renderer.world.quad(
      page.albedo,
      page.normal,
      frame.x,
      frame.y,
      frame.w,
      frame.h,
      Math.round(x),
      Math.round(y),
      frame.w * scaleX,
      frame.h * scaleY,
      pivotX * scaleX,
      pivotY * scaleY,
      style,
    );
  }

  barrierFlash(socket: number): void {
    const visual = this.turretVisuals.get(socket);
    if (visual) {
      visual.barrierFlash = 0.12;
    }
  }

  recoil(socket: number): void {
    const visual = this.turretVisuals.get(socket);
    if (visual) {
      visual.recoil = 1;
    }
  }

  drawSockets(
    context: ViewContext,
    turrets: TurretView[],
    activeSocket: number,
    rangeRadius: number,
  ): void {
    const { renderer, atlas, stageDef } = context;
    const field = spriteSet(atlas, 'field');
    const pad = field ? animationFrame(field, 'socket', 0) : null;
    const occupied = new Set(turrets.map((turret) => turret.socket));
    stageDef.sockets.forEach((socket, index) => {
      const pulse = 0.5 + 0.5 * Math.sin(context.time * 2.4 + index);
      if (pad) {
        this.part(
          context,
          pad,
          socket.x,
          socket.y,
          pad.w / 2,
          pad.h,
          mountRotation(socket.mount),
          1,
          1,
          0xffffff,
          occupied.has(index) ? 0.2 : 0.3 + pulse * 0.4,
          0,
        );
      }
      if (!occupied.has(index)) {
        const normal = mountNormal(socket.mount);
        drawGlow(
          renderer.fx,
          renderer.textures,
          socket.x + normal.x * 4,
          socket.y + normal.y * 4,
          7,
          0x5fe8ff,
          0.2 + pulse * 0.25,
          1.4,
        );
      }
      if (index === activeSocket) {
        const pivot = turretPivot(socket);
        drawRing(renderer.fx, renderer.textures, pivot.x, pivot.y, 13 + pulse * 2, 0x5fe8ff, 0.7);
        if (rangeRadius > 0) {
          drawCircle(
            renderer.fx,
            renderer.textures,
            pivot.x,
            pivot.y,
            rangeRadius,
            0x5fe8ff,
            0.8,
            context.time * 0.4,
          );
          drawGlow(
            renderer.fx,
            renderer.textures,
            pivot.x,
            pivot.y,
            rangeRadius,
            0x5fe8ff,
            0.04,
            1,
          );
        }
      }
    });
  }

  drawTurrets(context: ViewContext, turrets: TurretView[]): void {
    const { renderer, atlas, stageDef, effects } = context;
    const field = spriteSet(atlas, 'field');
    for (const turret of turrets) {
      const socket = stageDef.sockets[turret.socket];
      const set = spriteSet(atlas, `turret-${turret.kind}`);
      if (!socket || !set) {
        continue;
      }
      let visual = this.turretVisuals.get(turret.socket);
      if (!visual) {
        visual = {
          landed: turret.status !== 'building',
          unfolded: turret.status !== 'building',
          recoil: 0,
          barrierFlash: 0,
        };
        this.turretVisuals.set(turret.socket, visual);
      }
      const def = TURRETS[turret.kind];
      const normal = mountNormal(socket.mount);
      const rotation = mountRotation(socket.mount);
      const pivot = turretPivot(socket);
      const base = animationFrame(set, `base${turret.level}`, 0, 'base1');
      const head = animationFrame(set, `head${turret.level}`, 0, 'head1');
      if (!base || !head) {
        continue;
      }
      let unfold = 1;
      let boot = 1;
      if (turret.status === 'building') {
        const progress = 1 - turret.statusTicks / TURRET_BUILD_TICKS;
        const pod = field
          ? animationFrame(field, progress < POD_PHASE ? 'pod' : 'podOpen', 0)
          : null;
        if (progress < POD_PHASE) {
          const fall = 1 - progress / POD_PHASE;
          const podY = socket.y - fall * fall * 240;
          if (pod) {
            this.part(context, pod, socket.x, podY, pod.w / 2, pod.h, 0, 1, 1, 0xffffff, 0.6, 0);
          }
          drawStreak(
            renderer.fx,
            renderer.textures,
            socket.x,
            podY - 20,
            Math.PI / 2,
            60,
            10,
            0xffb060,
            0.7,
            2.4,
          );
          renderer.addLight(socket.x, podY - 10, 70, 0xffa050, 1, 20);
          continue;
        }
        if (!visual.landed) {
          visual.landed = true;
          effects.ring(socket.x, socket.y, 6, 44, 0xffd0a0, 0.3, 0.35);
          effects.smoke(socket.x, socket.y, 8, 0x8a8078, 20);
          effects.sparks(socket.x, socket.y, 12, 0xffd0a0, 170);
          effects.flash(socket.x, socket.y - 8, 120, 0xffb060, 1.6, 0.25);
          context.camera.addShake(0.35);
          playAt(context, 'podLand', socket.x);
        }
        unfold = Math.min(1, (progress - POD_PHASE) / (UNFOLD_PHASE - POD_PHASE));
        boot = progress < UNFOLD_PHASE ? 0 : Math.random() < 0.6 ? 1 : 0.2;
        if (!visual.unfolded && unfold > 0.15) {
          visual.unfolded = true;
          playAt(context, 'turretUnfold', socket.x, 0.8);
        }
        if (pod && unfold < 1) {
          this.part(
            context,
            pod,
            socket.x,
            socket.y,
            pod.w / 2,
            pod.h,
            rotation,
            1,
            1 - unfold * 0.7,
            0xffffff,
            0.3,
            0,
          );
        }
        if (unfold < 1 && Math.random() < 0.5) {
          effects.sparks(pivot.x, pivot.y, 1, 0x9fe8ff, 80);
        }
      }
      const offline = turret.status === 'offline';
      const upgrading = turret.status === 'upgrading';
      const tint = offline ? 0x566078 : 0xffffff;
      const glow = offline ? 0.02 : 0.5 * boot;
      const flash = upgrading && Math.floor(context.time * 16) % 2 === 0 ? 0.7 : 0;
      this.part(
        context,
        base,
        socket.x,
        socket.y,
        base.w / 2,
        base.h,
        rotation,
        1,
        unfold,
        tint,
        glow,
        flash,
      );
      visual.recoil *= 0.82;
      const rotating = turret.kind === 'pulse' || turret.kind === 'mortar';
      if (rotating) {
        const back = visual.recoil * 3;
        const headX = pivot.x - Math.cos(turret.aim) * back;
        const headY = pivot.y - Math.sin(turret.aim) * back;
        const mirrored = Math.cos(turret.aim) < 0 ? -1 : 1;
        this.part(
          context,
          head,
          headX,
          headY,
          head.w / 2,
          head.h / 2,
          turret.aim,
          unfold,
          mirrored * unfold,
          tint,
          glow,
          flash,
        );
      } else {
        const seatX = socket.x + normal.x * (base.h - 3);
        const seatY = socket.y + normal.y * (base.h - 3);
        this.part(
          context,
          head,
          seatX,
          seatY,
          head.w / 2,
          head.h,
          rotation,
          1,
          unfold,
          tint,
          glow,
          flash,
        );
      }
      if (offline) {
        if (Math.random() < 0.08) {
          effects.sparks(pivot.x, pivot.y, 3, 0x9fd8ff, 90);
        }
        if (Math.random() < 0.05) {
          effects.smoke(pivot.x, pivot.y, 1, 0x30303a, 22);
        }
        continue;
      }
      if (upgrading) {
        drawRing(
          renderer.fx,
          renderer.textures,
          pivot.x,
          pivot.y,
          12 + ((context.time * 40) % 14),
          def.color,
          0.6,
        );
      }
      if (turret.status !== 'online') {
        continue;
      }
      renderer.addLight(pivot.x, pivot.y, 40 + turret.level * 6, def.color, 0.35, 16);
      if (turret.kind === 'coil') {
        const tipX = socket.x + normal.x * (base.h + head.h - 5);
        const tipY = socket.y + normal.y * (base.h + head.h - 5);
        const pulse = 0.6 + 0.4 * Math.sin(context.time * 9 + turret.socket);
        drawGlow(
          renderer.fx,
          renderer.textures,
          tipX,
          tipY,
          6 + turret.level,
          def.color,
          0.5 + pulse * 0.4,
          2.4,
        );
      } else if (turret.kind === 'barrier') {
        this.drawBarrier(context, turret, visual);
      }
    }
  }

  private drawBarrier(context: ViewContext, turret: TurretView, visual: TurretVisual): void {
    const { renderer, stage, stageDef } = context;
    const socket = stageDef.sockets[turret.socket];
    const level = TURRETS.barrier.levels[turret.level - 1];
    if (turret.barrierHp <= 0) {
      if (Math.random() < 0.06) {
        context.effects.sparks(socket.x, socket.y - 8, 2, 0x7dffb0, 70);
      }
      return;
    }
    lanePosition(stage.lanes[socket.lane], stage.socketLaneDistance[turret.socket], scratchLane);
    const x = Math.round(scratchLane.x);
    const bottom = Math.round(scratchLane.y);
    const top = bottom - BARRIER_HEIGHT;
    const health = turret.barrierHp / level.barrierHp;
    if (visual.barrierFlash > 0) {
      visual.barrierFlash -= context.delta;
    }
    const hit = visual.barrierFlash > 0 ? 1 : 0;
    const strength = 0.35 + health * 0.5 + hit * 0.5;
    const color = hit ? 0xffffff : health > 0.35 ? 0x7dffb0 : 0xffc83a;
    drawRect(
      renderer.fx,
      renderer.textures,
      x - 3,
      top,
      6,
      BARRIER_HEIGHT,
      color,
      strength * 0.35,
      true,
      1.6,
    );
    drawRect(
      renderer.fx,
      renderer.textures,
      x - 1,
      top,
      2,
      BARRIER_HEIGHT,
      0xffffff,
      strength * 0.7,
      true,
      2.4,
    );
    for (let line = 0; line < 3; line += 1) {
      const offset = (context.time * 40 + line * (BARRIER_HEIGHT / 3)) % BARRIER_HEIGHT;
      drawRect(
        renderer.fx,
        renderer.textures,
        x - 5,
        bottom - offset,
        10,
        1,
        color,
        strength * 0.7,
        true,
        2,
      );
    }
    drawGlow(renderer.fx, renderer.textures, x, top, 6, color, strength, 2);
    drawGlow(renderer.fx, renderer.textures, x, bottom, 6, color, strength, 2);
    const pivot = turretPivot(socket);
    drawSegment(
      renderer.fx,
      renderer.textures,
      pivot.x,
      pivot.y,
      x,
      (top + bottom) / 2,
      1.5,
      color,
      0.3,
      1.6,
    );
    renderer.addLight(x, (top + bottom) / 2, 60, color, 0.6 * strength + hit, 16);
  }

  drawPickups(context: ViewContext, pickups: PickupView[]): void {
    const { renderer, atlas } = context;
    const field = spriteSet(atlas, 'field');
    if (!field) {
      return;
    }
    for (const pickup of pickups) {
      const frame = animationFrame(field, pickup.value > 6 ? 'crystalLarge' : 'crystalSmall', 0);
      if (!frame) {
        continue;
      }
      const bob = Math.sin(context.time * 8 + pickup.id) * 1.5;
      const style = resetStyle(context.style);
      style.glow = 0.9;
      drawFrame(
        renderer.world,
        atlas,
        frame,
        Math.round(pickup.x),
        Math.round(pickup.y + bob + frame.h / 2),
        style,
      );
      drawGlow(renderer.fx, renderer.textures, pickup.x, pickup.y + bob, 7, 0xffe08a, 0.45, 2);
      renderer.addLight(pickup.x, pickup.y, 22, 0xffe08a, 0.3, 10);
    }
  }

  drawShots(context: ViewContext, shots: ShotView[], heroColors: number[]): void {
    const { renderer, atlas, effects } = context;
    const fx = renderer.fx;
    const textures = renderer.textures;
    const field = spriteSet(atlas, 'field');
    const next = this.spare;
    next.clear();
    for (const shot of shots) {
      const heroColor = shot.slot >= 0 ? (heroColors[shot.slot] ?? 0xfff2a0) : 0xfff2a0;
      const color =
        shot.kind.startsWith('hero') && shot.element === 'none' ? heroColor : shotColor(shot);
      const angle = Math.atan2(shot.vy, shot.vx);
      next.set(shot.id, { x: shot.x, y: shot.y, kind: shot.kind, color });
      switch (shot.kind) {
        case 'heroShot':
        case 'heroRound':
          drawStreak(
            fx,
            textures,
            shot.x + Math.cos(angle) * 4,
            shot.y,
            angle,
            14,
            4,
            color,
            1,
            2.8,
          );
          drawGlow(fx, textures, shot.x, shot.y, 4, 0xffffff, 0.9, 3);
          renderer.addLight(shot.x, shot.y, 34, color, 0.6, 14);
          break;
        case 'heroCharge1':
          drawStreak(fx, textures, shot.x + Math.cos(angle) * 6, shot.y, angle, 24, 9, color, 1, 3);
          drawGlow(fx, textures, shot.x, shot.y, 8, 0xffffff, 0.9, 3.2);
          renderer.addLight(shot.x, shot.y, 60, color, 1, 16);
          break;
        case 'heroCharge2': {
          const pulse = 1 + 0.15 * Math.sin(context.time * 40);
          drawStreak(
            fx,
            textures,
            shot.x + Math.cos(angle) * 10,
            shot.y,
            angle,
            44,
            22 * pulse,
            color,
            1,
            3.2,
          );
          drawGlow(fx, textures, shot.x, shot.y, 16 * pulse, color, 0.9, 3);
          drawGlow(fx, textures, shot.x, shot.y, 8, 0xffffff, 1, 4);
          renderer.addLight(shot.x, shot.y, 110, color, 1.5, 20);
          if (Math.random() < 0.8) {
            effects.mote(
              shot.x - shot.vx,
              shot.y + (Math.random() * 2 - 1) * 8,
              -shot.vx * 6,
              (Math.random() * 2 - 1) * 30,
              0.3,
              color,
              2.4,
            );
          }
          break;
        }
        case 'pulse':
          drawStreak(
            fx,
            textures,
            shot.x + Math.cos(angle) * 3,
            shot.y + Math.sin(angle) * 3,
            angle,
            12,
            4,
            color,
            1,
            2.8,
          );
          renderer.addLight(shot.x, shot.y, 28, color, 0.45, 12);
          break;
        case 'rifle':
          drawGlow(fx, textures, shot.x, shot.y, 5, color, 0.9, 2.6);
          drawGlow(fx, textures, shot.x, shot.y, 2, 0xffffff, 1, 3);
          renderer.addLight(shot.x, shot.y, 24, color, 0.4, 10);
          break;
        case 'sniper':
          drawStreak(fx, textures, shot.x, shot.y, angle, 60, 5, color, 1, 3.2);
          renderer.addLight(shot.x, shot.y, 50, color, 1, 12);
          break;
        case 'bossOrb': {
          const pulse = 1 + 0.2 * Math.sin(context.time * 16 + shot.id);
          drawGlow(fx, textures, shot.x, shot.y, 11 * pulse, color, 0.9, 2.6);
          drawGlow(fx, textures, shot.x, shot.y, 5, 0xffffff, 1, 3.4);
          renderer.addLight(shot.x, shot.y, 64, color, 0.9, 16);
          break;
        }
        case 'mortar':
        case 'grenade':
        case 'bossShell': {
          const frame = field
            ? animationFrame(field, shot.kind === 'grenade' ? 'grenade' : 'shell', 0)
            : null;
          if (frame) {
            const style = resetStyle(context.style);
            style.rotation = shot.kind === 'grenade' ? context.time * 14 : angle;
            style.glow = 0.8;
            const page = atlas.pages[frame.page];
            if (page) {
              renderer.world.quad(
                page.albedo,
                page.normal,
                frame.x,
                frame.y,
                frame.w,
                frame.h,
                Math.round(shot.x),
                Math.round(shot.y),
                frame.w,
                frame.h,
                frame.w / 2,
                frame.h / 2,
                style,
              );
            }
          }
          drawGlow(fx, textures, shot.x, shot.y, 6, color, 0.6, 2);
          renderer.addLight(shot.x, shot.y, 36, color, 0.5, 14);
          if (Math.random() < 0.5) {
            effects.smoke(shot.x, shot.y, 1, 0x4a4650, 4);
          }
          break;
        }
      }
    }
    for (const [id, shot] of this.tracked) {
      if (!next.has(id) && shot.kind !== 'mortar' && shot.kind !== 'grenade') {
        effects.sparks(shot.x, shot.y, shot.kind === 'heroCharge2' ? 12 : 4, shot.color, 110);
        effects.flash(shot.x, shot.y, shot.kind === 'heroCharge2' ? 90 : 36, shot.color, 0.9, 0.1);
        if (shot.kind.startsWith('hero')) {
          playAt(context, 'shotHit', shot.x, 0.5);
        }
      }
    }
    this.spare = this.tracked;
    this.tracked = next;
  }

  drawHazards(context: ViewContext, hazards: HazardView[]): void {
    const { renderer, atlas } = context;
    const fx = renderer.fx;
    const textures = renderer.textures;
    const field = spriteSet(atlas, 'field');
    for (const hazard of hazards) {
      if (hazard.pattern === 'scorch') {
        continue;
      }
      const charging = hazard.windupLeft > 0;
      const progress = hazard.windupTotal > 0 ? 1 - hazard.windupLeft / hazard.windupTotal : 1;
      if (hazard.shape === 'circle') {
        if (!charging) {
          continue;
        }
        const color = hazard.pattern === 'jam' ? 0xc9a6ff : 0xff5a3a;
        const squash = hazard.pattern === 'jam' ? 1 : 0.34;
        const blink = 0.55 + 0.45 * Math.sin(context.time * (8 + progress * 26));
        drawRing(fx, textures, hazard.x, hazard.y, hazard.radius, color, 0.5 + blink * 0.4, squash);
        drawRing(
          fx,
          textures,
          hazard.x,
          hazard.y,
          hazard.radius * (1 - progress),
          0xffffff,
          0.8,
          squash,
        );
        fx.quad(
          textures.glow,
          null,
          0,
          0,
          64,
          64,
          hazard.x,
          hazard.y,
          hazard.radius * 2,
          hazard.radius * 2 * squash,
          hazard.radius,
          hazard.radius * squash,
          {
            ...resetStyle(context.style),
            color,
            alpha: 0.12 + progress * 0.3,
            additive: true,
            glow: 0.5,
          },
        );
        renderer.addLight(
          hazard.x,
          hazard.y - 6,
          hazard.radius * 2,
          color,
          0.3 + progress * 0.7,
          14,
        );
        if (hazard.pattern === 'barrage' && progress > 0.45 && field) {
          const fall = 1 - (progress - 0.45) / 0.55;
          const shell = animationFrame(field, 'shell', 0);
          const shellX = hazard.x + fall * 70;
          const shellY = hazard.y - fall * 260;
          if (shell) {
            const style = resetStyle(context.style);
            style.rotation = Math.PI * 0.6;
            style.glow = 0.9;
            drawFrame(
              renderer.world,
              atlas,
              shell,
              Math.round(shellX),
              Math.round(shellY),
              style,
              1.4,
              1.4,
            );
          }
          drawStreak(fx, textures, shellX, shellY, Math.PI * 0.6, 34, 6, 0xffb060, 0.8, 2.6);
        }
      } else if (hazard.shape === 'beam') {
        const endX = hazard.x + Math.cos(hazard.angle) * hazard.length;
        const endY = hazard.y + Math.sin(hazard.angle) * hazard.length;
        if (charging) {
          const blink = 0.35 + 0.5 * Math.abs(Math.sin(context.time * (6 + progress * 30)));
          drawSegment(fx, textures, hazard.x, hazard.y, endX, endY, 2, 0xff5a3a, blink, 2);
          drawGlow(fx, textures, hazard.x, hazard.y, 6 + progress * 10, 0xff8a5a, 0.9, 3);
          renderer.addLight(hazard.x, hazard.y, 60 + progress * 60, 0xff6a3a, 0.5 + progress, 18);
        } else {
          const width = hazard.radius * 2 * (0.9 + 0.1 * Math.sin(context.time * 60));
          drawSegment(
            fx,
            textures,
            hazard.x,
            hazard.y,
            endX,
            endY,
            width * 2.2,
            0xff5a2a,
            0.6,
            2.4,
          );
          drawSegment(fx, textures, hazard.x, hazard.y, endX, endY, width, 0xffe0a0, 1, 3.4);
          drawSegment(fx, textures, hazard.x, hazard.y, endX, endY, width * 0.4, 0xffffff, 1, 4);
          for (let step = 0; step < 4; step += 1) {
            const t = step / 3.2;
            renderer.addLight(
              hazard.x + (endX - hazard.x) * t * 0.6,
              hazard.y + (endY - hazard.y) * t * 0.6,
              90,
              0xff7a3a,
              1.2,
              20,
            );
          }
          context.camera.addShake(0.03);
        }
      } else if (!charging) {
        drawStreak(
          fx,
          textures,
          hazard.x,
          hazard.y - hazard.radius * 0.5,
          hazard.angle,
          6,
          hazard.radius,
          0xffd0a0,
          1,
          3,
        );
        drawGlow(
          fx,
          textures,
          hazard.x,
          hazard.y - hazard.radius * 0.4,
          hazard.radius * 0.9,
          0xff8a4a,
          0.8,
          2.6,
        );
        drawRing(fx, textures, hazard.x, hazard.y, hazard.radius * 0.7, 0xffd0a0, 0.7, 0.4);
        renderer.addLight(hazard.x, hazard.y - 8, 70, 0xff8a4a, 0.9, 14);
        if (Math.random() < 0.5) {
          context.effects.smoke(hazard.x, hazard.y, 1, 0x7a6a60, 12);
        }
      }
    }
  }
}
