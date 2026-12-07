import { TILE_SIZE } from '@shared/constants';
import { type StageRuntime, tileAt } from '@shared/sim';
import type { AtlasFrame } from '@shared/types';
import { TILE } from '@shared/types';
import {
  type BitmapFont,
  DEFAULT_STYLE,
  drawArc,
  drawFrame,
  drawGlow,
  drawRing,
  drawSegment,
  drawStreak,
  drawText,
  type QuadStyle,
  type Renderer,
  type SpriteAtlas,
} from '../render';

const PARTICLE_LIMIT = 900;
const FLASH_LIMIT = 12;
const NUMBER_LIMIT = 40;
const BOLT_LIMIT = 14;
const RING_LIMIT = 20;
const GHOST_LIMIT = 56;
const SLASH_LIMIT = 16;
const BURST_LIMIT = 28;
const DECAL_LIMIT = 20;

type ParticleKind = 'spark' | 'smoke' | 'debris' | 'mote';

interface Particle {
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  spin: number;
  rotation: number;
  frame: AtlasFrame | null;
  bounce: boolean;
}

interface Flash {
  x: number;
  y: number;
  radius: number;
  color: number;
  intensity: number;
  life: number;
  maxLife: number;
}

interface FloatingNumber {
  x: number;
  y: number;
  text: string;
  color: number;
  life: number;
  maxLife: number;
}

interface Bolt {
  points: number[];
  color: number;
  life: number;
  maxLife: number;
  seed: number;
  width: number;
}

interface Ring {
  x: number;
  y: number;
  fromRadius: number;
  toRadius: number;
  color: number;
  life: number;
  maxLife: number;
  squash: number;
}

interface Ghost {
  frame: AtlasFrame;
  x: number;
  y: number;
  flipX: boolean;
  color: number;
  life: number;
  maxLife: number;
}

export interface SlashShape {
  kind: 'arc' | 'thrust';
  inner: number;
  outer: number;
  from: number;
  to: number;
  squash: number;
  offsetX: number;
  offsetY: number;
  length: number;
  width: number;
}

interface Slash {
  shape: SlashShape;
  x: number;
  y: number;
  dir: number;
  color: number;
  life: number;
  maxLife: number;
  owner: number;
}

interface Burst {
  x: number;
  y: number;
  scale: number;
  life: number;
  maxLife: number;
}

interface Decal {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
}

function pooled<T>(pool: T[], limit: number, create: () => T): T {
  if (pool.length < limit) {
    const item = create();
    pool.push(item);
    return item;
  }
  return pool[0];
}

export class Effects {
  private readonly particles: Particle[] = [];
  private readonly flashes: Flash[] = [];
  private readonly numbers: FloatingNumber[] = [];
  private readonly bolts: Bolt[] = [];
  private readonly rings: Ring[] = [];
  private readonly ghosts: Ghost[] = [];
  private readonly slashes: Slash[] = [];
  private readonly bursts: Burst[] = [];
  private readonly decals: Decal[] = [];
  private readonly style: QuadStyle = { ...DEFAULT_STYLE };
  private stage: StageRuntime | null = null;

  setStage(stage: StageRuntime | null): void {
    this.stage = stage;
    this.clear();
  }

  clear(): void {
    this.particles.length = 0;
    this.flashes.length = 0;
    this.numbers.length = 0;
    this.bolts.length = 0;
    this.rings.length = 0;
    this.ghosts.length = 0;
    this.slashes.length = 0;
    this.bursts.length = 0;
    this.decals.length = 0;
  }

  private particle(): Particle {
    if (this.particles.length >= PARTICLE_LIMIT) {
      this.particles.shift();
    }
    const particle: Particle = {
      kind: 'spark',
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      gravity: 0,
      drag: 1,
      life: 0,
      maxLife: 1,
      size: 1,
      color: 0xffffff,
      spin: 0,
      rotation: 0,
      frame: null,
      bounce: false,
    };
    this.particles.push(particle);
    return particle;
  }

  sparks(
    x: number,
    y: number,
    count: number,
    color: number,
    speed: number,
    dirX = 0,
    spread = Math.PI,
  ): void {
    const base = dirX === 0 ? -Math.PI / 2 : dirX > 0 ? 0 : Math.PI;
    for (let index = 0; index < count; index += 1) {
      const angle = base + (Math.random() * 2 - 1) * spread;
      const velocity = speed * (0.35 + Math.random() * 0.85);
      const particle = this.particle();
      particle.kind = 'spark';
      particle.x = x;
      particle.y = y;
      particle.vx = Math.cos(angle) * velocity;
      particle.vy = Math.sin(angle) * velocity - speed * 0.2;
      particle.gravity = 420;
      particle.drag = 0.94;
      particle.maxLife = 0.16 + Math.random() * 0.3;
      particle.life = particle.maxLife;
      particle.size = 1 + Math.random() * 1.5;
      particle.color = color;
      particle.bounce = true;
    }
  }

  smoke(x: number, y: number, count: number, color: number, rise: number): void {
    for (let index = 0; index < count; index += 1) {
      const particle = this.particle();
      particle.kind = 'smoke';
      particle.x = x + (Math.random() * 2 - 1) * 5;
      particle.y = y + (Math.random() * 2 - 1) * 4;
      particle.vx = (Math.random() * 2 - 1) * 14;
      particle.vy = -rise * (0.5 + Math.random());
      particle.gravity = -12;
      particle.drag = 0.95;
      particle.maxLife = 0.5 + Math.random() * 0.6;
      particle.life = particle.maxLife;
      particle.size = 4 + Math.random() * 6;
      particle.color = color;
      particle.bounce = false;
    }
  }

  debris(
    x: number,
    y: number,
    frames: AtlasFrame[],
    count: number,
    dirX: number,
    force: number,
  ): void {
    if (frames.length === 0) {
      return;
    }
    for (let index = 0; index < count; index += 1) {
      const particle = this.particle();
      particle.kind = 'debris';
      particle.frame = frames[Math.floor(Math.random() * frames.length)];
      particle.x = x + (Math.random() * 2 - 1) * 6;
      particle.y = y - Math.random() * 14;
      particle.vx =
        dirX * force * (0.3 + Math.random() * 0.8) + (Math.random() * 2 - 1) * force * 0.5;
      particle.vy = -force * (0.5 + Math.random() * 0.9);
      particle.gravity = 520;
      particle.drag = 0.985;
      particle.maxLife = 0.9 + Math.random() * 0.8;
      particle.life = particle.maxLife;
      particle.size = 1;
      particle.color = 0xffffff;
      particle.rotation = Math.random() * Math.PI * 2;
      particle.spin = (Math.random() * 2 - 1) * 14;
      particle.bounce = true;
    }
  }

  mote(
    x: number,
    y: number,
    vx: number,
    vy: number,
    life: number,
    color: number,
    size: number,
  ): void {
    const particle = this.particle();
    particle.kind = 'mote';
    particle.x = x;
    particle.y = y;
    particle.vx = vx;
    particle.vy = vy;
    particle.gravity = 0;
    particle.drag = 0.97;
    particle.maxLife = life;
    particle.life = life;
    particle.size = size;
    particle.color = color;
    particle.bounce = false;
  }

  flash(
    x: number,
    y: number,
    radius: number,
    color: number,
    intensity: number,
    seconds: number,
  ): void {
    let slot = this.flashes.find((candidate) => candidate.life <= 0);
    if (!slot) {
      slot = pooled(this.flashes, FLASH_LIMIT, () => ({
        x: 0,
        y: 0,
        radius: 0,
        color: 0,
        intensity: 0,
        life: 0,
        maxLife: 1,
      }));
      if (slot.life > 0) {
        slot = this.flashes.reduce((weakest, candidate) =>
          candidate.life * candidate.intensity < weakest.life * weakest.intensity
            ? candidate
            : weakest,
        );
      }
    }
    slot.x = x;
    slot.y = y;
    slot.radius = radius;
    slot.color = color;
    slot.intensity = intensity;
    slot.life = seconds;
    slot.maxLife = seconds;
  }

  number(x: number, y: number, text: string, color: number): void {
    if (this.numbers.length >= NUMBER_LIMIT) {
      this.numbers.shift();
    }
    this.numbers.push({
      x: x + (Math.random() * 2 - 1) * 5,
      y,
      text,
      color,
      life: 0.7,
      maxLife: 0.7,
    });
  }

  bolt(points: number[], color: number, width = 2): void {
    if (this.bolts.length >= BOLT_LIMIT) {
      this.bolts.shift();
    }
    this.bolts.push({
      points: [...points],
      color,
      life: 0.2,
      maxLife: 0.2,
      seed: Math.random() * 1000,
      width,
    });
  }

  ring(
    x: number,
    y: number,
    fromRadius: number,
    toRadius: number,
    color: number,
    seconds: number,
    squash = 1,
  ): void {
    if (this.rings.length >= RING_LIMIT) {
      this.rings.shift();
    }
    this.rings.push({ x, y, fromRadius, toRadius, color, life: seconds, maxLife: seconds, squash });
  }

  ghost(
    frame: AtlasFrame,
    x: number,
    y: number,
    flipX: boolean,
    color: number,
    seconds: number,
  ): void {
    if (this.ghosts.length >= GHOST_LIMIT) {
      this.ghosts.shift();
    }
    this.ghosts.push({ frame, x, y, flipX, color, life: seconds, maxLife: seconds });
  }

  slash(
    shape: SlashShape,
    x: number,
    y: number,
    dir: number,
    color: number,
    seconds: number,
    owner = -1,
  ): void {
    if (this.slashes.length >= SLASH_LIMIT) {
      this.slashes.shift();
    }
    this.slashes.push({ shape, x, y, dir, color, life: seconds, maxLife: seconds, owner });
  }

  burst(x: number, y: number, scale: number): void {
    if (this.bursts.length >= BURST_LIMIT) {
      this.bursts.shift();
    }
    this.bursts.push({ x, y, scale, life: 0.42, maxLife: 0.42 });
  }

  decal(x: number, y: number, radius: number, seconds: number): void {
    if (this.decals.length >= DECAL_LIMIT) {
      this.decals.shift();
    }
    this.decals.push({ x, y, radius, life: seconds, maxLife: seconds });
  }

  explosion(x: number, y: number, radius: number, color: number, frames: AtlasFrame[]): void {
    this.burst(x, y, Math.max(0.5, radius / 24));
    this.flash(x, y, radius * 2.4, color, 0.8, 0.22);
    this.ring(x, y, radius * 0.3, radius * 1.25, color, 0.26);
    this.sparks(x, y, Math.round(6 + radius * 0.35), 0xfff0b0, 120 + radius * 3);
    this.smoke(x, y, Math.round(3 + radius * 0.12), 0x30303a, 26);
    this.debris(x, y, frames, Math.round(radius * 0.08), 0, 110 + radius * 2);
  }

  private solid(x: number, y: number): boolean {
    const stage = this.stage;
    if (!stage) {
      return false;
    }
    const tile = tileAt(stage, Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE));
    return tile === TILE.solid;
  }

  update(deltaSeconds: number): void {
    let write = 0;
    for (const particle of this.particles) {
      particle.life -= deltaSeconds;
      if (particle.life <= 0) {
        continue;
      }
      particle.vy += particle.gravity * deltaSeconds;
      particle.vx *= particle.drag;
      particle.vy *= particle.drag;
      const nextX = particle.x + particle.vx * deltaSeconds;
      const nextY = particle.y + particle.vy * deltaSeconds;
      if (particle.bounce && this.solid(nextX, nextY)) {
        if (this.solid(particle.x, nextY)) {
          particle.vy = -particle.vy * 0.42;
          particle.vx *= 0.7;
          particle.spin *= 0.6;
        } else {
          particle.vx = -particle.vx * 0.5;
        }
      } else {
        particle.x = nextX;
        particle.y = nextY;
      }
      particle.rotation += particle.spin * deltaSeconds;
      this.particles[write] = particle;
      write += 1;
    }
    this.particles.length = write;
    for (const flash of this.flashes) {
      flash.life -= deltaSeconds;
    }
    this.age(this.numbers, deltaSeconds);
    this.age(this.bolts, deltaSeconds);
    this.age(this.rings, deltaSeconds);
    this.age(this.ghosts, deltaSeconds);
    this.age(this.slashes, deltaSeconds);
    this.age(this.bursts, deltaSeconds);
    this.age(this.decals, deltaSeconds);
    for (const number of this.numbers) {
      number.y -= 22 * deltaSeconds;
    }
  }

  private age<T extends { life: number }>(items: T[], deltaSeconds: number): void {
    let write = 0;
    for (const item of items) {
      item.life -= deltaSeconds;
      if (item.life > 0) {
        items[write] = item;
        write += 1;
      }
    }
    items.length = write;
  }

  anchorSlashes(owner: number, x: number, y: number): void {
    for (const slash of this.slashes) {
      if (slash.owner === owner) {
        slash.x = x;
        slash.y = y;
      }
    }
  }

  drawDecals(renderer: Renderer): void {
    for (const decal of this.decals) {
      const fade = Math.min(1, decal.life / Math.min(1, decal.maxLife));
      const heat = Math.max(0, decal.life / decal.maxLife);
      drawGlow(
        renderer.fx,
        renderer.textures,
        decal.x,
        decal.y - 1,
        decal.radius,
        0xff5a1a,
        0.34 * heat,
        1.4,
      );
      drawRing(
        renderer.fx,
        renderer.textures,
        decal.x,
        decal.y,
        decal.radius,
        0xff9a3a,
        0.4 * fade * heat,
        0.28,
      );
      renderer.addLight(decal.x, decal.y - 6, decal.radius * 2.4, 0xff6a2a, 0.8 * heat, 14);
    }
  }

  draw(
    renderer: Renderer,
    atlas: SpriteAtlas,
    font: BitmapFont,
    burstFrames: AtlasFrame[],
    showNumbers: boolean,
  ): void {
    const fx = renderer.fx;
    const textures = renderer.textures;
    const style = this.style;
    for (const ghost of this.ghosts) {
      const t = ghost.life / ghost.maxLife;
      style.color = ghost.color;
      style.alpha = t * 0.6;
      style.flash = 1;
      style.glow = 0.4;
      style.flipX = ghost.flipX;
      style.additive = true;
      style.rotation = 0;
      drawFrame(
        fx,
        atlas,
        ghost.frame,
        Math.round(ghost.x),
        Math.round(ghost.y),
        style,
        1,
        1,
        false,
      );
    }
    for (const slash of this.slashes) {
      const t = 1 - slash.life / slash.maxLife;
      const fade = (1 - t) * (1 - t);
      const shape = slash.shape;
      const originX = slash.x + slash.dir * shape.offsetX;
      const originY = slash.y + shape.offsetY;
      if (shape.kind === 'thrust') {
        const reach = shape.length * Math.min(1, t * 3 + 0.4);
        const angle = slash.dir > 0 ? 0 : Math.PI;
        drawStreak(
          fx,
          textures,
          originX + slash.dir * reach,
          originY,
          angle,
          reach,
          shape.width,
          slash.color,
          fade,
          2.4,
        );
        drawStreak(
          fx,
          textures,
          originX + slash.dir * reach,
          originY,
          angle,
          reach * 0.8,
          shape.width * 0.4,
          0xffffff,
          fade,
          3,
        );
      } else {
        const sweep = Math.min(1, t * 2.4 + 0.25);
        const from = slash.dir > 0 ? shape.from : Math.PI - shape.from;
        const to = slash.dir > 0 ? shape.to : Math.PI - shape.to;
        const head = from + (to - from) * sweep;
        const tail = from + (to - from) * Math.max(0, sweep - 0.7);
        const band = (shape.outer - shape.inner) * 0.5;
        drawArc(
          fx,
          textures,
          originX,
          originY,
          shape.outer - band,
          shape.outer,
          tail,
          head,
          shape.squash,
          slash.color,
          fade * 0.85,
          1.5,
        );
        drawArc(
          fx,
          textures,
          originX,
          originY,
          shape.outer - band * 0.45,
          shape.outer - band * 0.1,
          tail,
          head,
          shape.squash,
          0xffffff,
          fade,
          2,
        );
      }
      renderer.addLight(originX + slash.dir * 18, originY, 60, slash.color, 0.55 * fade, 20);
    }
    for (const particle of this.particles) {
      const t = particle.life / particle.maxLife;
      if (particle.kind === 'spark') {
        const angle = Math.atan2(particle.vy, particle.vx);
        const length = Math.min(9, 2 + Math.hypot(particle.vx, particle.vy) * 0.035);
        drawStreak(
          fx,
          textures,
          particle.x,
          particle.y,
          angle,
          length,
          particle.size,
          particle.color,
          Math.min(1, t * 2),
          2.6,
        );
      } else if (particle.kind === 'smoke') {
        const radius = particle.size * (1.6 - t * 0.6);
        style.color = particle.color;
        style.alpha = t * 0.38;
        style.flash = 0;
        style.glow = 0.25;
        style.flipX = false;
        style.additive = false;
        style.rotation = 0;
        fx.quad(
          textures.glow,
          null,
          0,
          0,
          64,
          64,
          particle.x,
          particle.y,
          radius * 2,
          radius * 2,
          radius,
          radius,
          style,
        );
      } else if (particle.kind === 'mote') {
        drawGlow(
          fx,
          textures,
          particle.x,
          particle.y,
          particle.size,
          particle.color,
          Math.min(1, t * 1.5) * 0.8,
          1.6,
        );
      } else if (particle.frame) {
        style.color = 0xd0d4e0;
        style.alpha = Math.min(1, t * 3);
        style.flash = 0;
        style.glow = 0.25;
        style.flipX = false;
        style.additive = false;
        style.rotation = particle.rotation;
        drawFrame(fx, atlas, particle.frame, particle.x, particle.y, style, 1, 1, false);
      }
    }
    for (const burst of this.bursts) {
      const progress = 1 - burst.life / burst.maxLife;
      const frame =
        burstFrames[Math.min(burstFrames.length - 1, Math.floor(progress * burstFrames.length))];
      if (frame) {
        style.color = 0xffffff;
        style.alpha = 1;
        style.flash = 0;
        style.glow = progress < 0.35 ? 0.36 : 0.26;
        style.flipX = false;
        style.additive = progress < 0.35;
        style.rotation = 0;
        drawFrame(
          fx,
          atlas,
          frame,
          Math.round(burst.x),
          Math.round(burst.y),
          style,
          burst.scale,
          burst.scale,
          false,
        );
      }
    }
    for (const ring of this.rings) {
      const t = 1 - ring.life / ring.maxLife;
      const radius = ring.fromRadius + (ring.toRadius - ring.fromRadius) * (1 - (1 - t) * (1 - t));
      drawRing(fx, textures, ring.x, ring.y, radius, ring.color, (1 - t) * 0.9, ring.squash);
    }
    for (const bolt of this.bolts) {
      const fade = bolt.life / bolt.maxLife;
      const jitterSeed = bolt.seed + Math.floor(bolt.life * 60);
      for (let index = 0; index + 3 < bolt.points.length; index += 2) {
        this.drawBoltSegment(
          renderer,
          bolt.points[index],
          bolt.points[index + 1],
          bolt.points[index + 2],
          bolt.points[index + 3],
          bolt.color,
          fade,
          jitterSeed + index * 7.3,
          bolt.width,
        );
      }
    }
    for (const flash of this.flashes) {
      if (flash.life > 0) {
        const t = flash.life / flash.maxLife;
        renderer.addLight(flash.x, flash.y, flash.radius, flash.color, flash.intensity * t * t, 30);
        drawGlow(
          fx,
          textures,
          flash.x,
          flash.y,
          flash.radius * 0.24 * (0.6 + t * 0.4),
          flash.color,
          t * 0.5,
          1.4,
        );
      }
    }
    if (showNumbers) {
      for (const number of this.numbers) {
        const fade = Math.min(1, (number.life / number.maxLife) * 2.5);
        drawText(fx, font, number.text, number.x, number.y, number.color, fade, 'center');
      }
    }
  }

  private drawBoltSegment(
    renderer: Renderer,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: number,
    fade: number,
    seed: number,
    width: number,
  ): void {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 12));
    let previousX = x0;
    let previousY = y0;
    for (let step = 1; step <= steps; step += 1) {
      const t = step / steps;
      const wobble = step === steps ? 0 : Math.sin(seed * 12.9898 + step * 78.233) * 6;
      const wobbleY = step === steps ? 0 : Math.cos(seed * 4.123 + step * 39.346) * 6;
      const x = x0 + (x1 - x0) * t + wobble;
      const y = y0 + (y1 - y0) * t + wobbleY;
      drawSegment(
        renderer.fx,
        renderer.textures,
        previousX,
        previousY,
        x,
        y,
        width + 3,
        color,
        fade * 0.6,
        2,
      );
      drawSegment(
        renderer.fx,
        renderer.textures,
        previousX,
        previousY,
        x,
        y,
        width,
        0xffffff,
        fade,
        3.4,
      );
      previousX = x;
      previousY = y;
    }
    renderer.addLight((x0 + x1) / 2, (y0 + y1) / 2, 70, color, 1.1 * fade, 22);
  }
}
