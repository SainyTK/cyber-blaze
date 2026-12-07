import { ENEMIES, type EnemyKind, TILE_SIZE } from '@shared/constants';
import { tileAt } from '@shared/sim';
import type { AtlasFrame, EnemyView } from '@shared/types';
import { ENEMY_FLAG, TILE } from '@shared/types';
import { animationFrame, drawFrame, drawGlow, drawRect, drawSegment, spriteSet } from '../render';
import { playAt, resetStyle, type ViewContext } from './context';

const CORPSE_SECONDS = 0.16;
const FLASH_SECONDS = 0.09;
const SHADOW_SCAN_ROWS = 18;

interface EnemyVisual {
  flash: number;
  walk: number;
  seenAt: number;
  jolt: number;
}

interface Corpse {
  kind: EnemyKind;
  x: number;
  y: number;
  flipX: boolean;
  dir: number;
  life: number;
}

export class EnemyVisuals {
  private readonly visuals = new Map<number, EnemyVisual>();
  private readonly corpses: Corpse[] = [];
  private sweepClock = 0;

  clear(): void {
    this.visuals.clear();
    this.corpses.length = 0;
  }

  private visual(id: number, time: number): EnemyVisual {
    let visual = this.visuals.get(id);
    if (!visual) {
      visual = { flash: 0, walk: Math.random(), seenAt: time, jolt: 0 };
      this.visuals.set(id, visual);
    }
    visual.seenAt = time;
    return visual;
  }

  hit(id: number, time: number, heavy: boolean, dir: number): void {
    const visual = this.visual(id, time);
    visual.flash = heavy ? FLASH_SECONDS * 1.6 : FLASH_SECONDS;
    visual.jolt = dir * (heavy ? 3 : 2);
  }

  kill(kind: EnemyKind, x: number, y: number, dir: number): void {
    this.corpses.push({ kind, x, y, flipX: dir > 0, dir, life: CORPSE_SECONDS });
  }

  private groundBelow(context: ViewContext, x: number, y: number): number {
    const column = Math.floor(x / TILE_SIZE);
    const startRow = Math.floor(y / TILE_SIZE);
    for (let row = startRow; row < startRow + SHADOW_SCAN_ROWS; row += 1) {
      if (tileAt(context.stage, column, row) !== TILE.empty) {
        return row * TILE_SIZE;
      }
    }
    return -1;
  }

  private scrapFrames(context: ViewContext): AtlasFrame[] {
    return spriteSet(context.atlas, 'scrap')?.frames ?? [];
  }

  private finishCorpse(context: ViewContext, corpse: Corpse): void {
    const def = ENEMIES[corpse.kind];
    const centerY = corpse.y - def.height * 0.5;
    const radius = def.halfWidth * 1.5 + 6;
    const scrap = this.scrapFrames(context);
    context.effects.explosion(corpse.x, centerY, radius, 0xffb060, scrap);
    context.effects.debris(corpse.x, centerY, scrap, Math.round(2 + def.mass * 2), corpse.dir, 120);
    context.camera.addShake(Math.min(0.35, 0.05 + def.mass * 0.05));
    playAt(
      context,
      def.splitInto ? 'carrierSplit' : def.mass > 2 ? 'explosionLarge' : 'explosionSmall',
      corpse.x,
      0.8,
    );
  }

  draw(context: ViewContext, enemies: EnemyView[]): void {
    const { renderer, atlas } = context;
    const time = context.time;
    for (const enemy of enemies) {
      const def = ENEMIES[enemy.kind];
      const set = spriteSet(atlas, `enemy-${enemy.kind}`);
      if (!set) {
        continue;
      }
      const visual = this.visual(enemy.id, time);
      const flags = enemy.flags;
      const halted =
        (flags &
          (ENEMY_FLAG.blocked | ENEMY_FLAG.stunned | ENEMY_FLAG.windup | ENEMY_FLAG.airborne)) !==
        0;
      if (!halted) {
        visual.walk += context.delta * (def.speed > 50 ? 1.6 : 1);
      }
      if (visual.flash > 0) {
        visual.flash -= context.delta;
      }
      visual.jolt *= 0.8;
      let frame: AtlasFrame | null;
      if (visual.flash > 0 || (flags & ENEMY_FLAG.stunned) !== 0) {
        frame = animationFrame(set, 'hurt', 0, 'move');
      } else if ((flags & ENEMY_FLAG.attacking) !== 0) {
        frame = animationFrame(set, 'attack', 1, 'move');
      } else if ((flags & (ENEMY_FLAG.windup | ENEMY_FLAG.armed)) !== 0) {
        frame = animationFrame(set, 'attack', 0, 'move');
      } else {
        frame = animationFrame(set, 'move', visual.walk, 'move');
      }
      if (!frame) {
        continue;
      }
      const bob = def.flying ? Math.sin(time * 5 + enemy.id) * 2 : 0;
      const x = Math.round(enemy.x + visual.jolt);
      const y = Math.round(enemy.y + bob);
      const centerY = y - def.height * 0.5;
      const style = resetStyle(context.style);
      style.flipX = enemy.facing === -1;
      style.rotation = enemy.angle;
      style.flash = visual.flash > 0 ? 1 : 0;
      if ((flags & ENEMY_FLAG.chilled) !== 0) {
        style.color = 0x9fd4ff;
      } else if ((flags & ENEMY_FLAG.burning) !== 0) {
        style.color = Math.floor(time * 20) % 2 === 0 ? 0xffc8a0 : 0xffa070;
      } else if ((flags & ENEMY_FLAG.slowed) !== 0) {
        style.color = 0xd0c0ff;
      }
      if ((flags & ENEMY_FLAG.armed) !== 0) {
        style.flash = Math.floor(time * 14) % 2 === 0 ? 0.8 : 0;
        renderer.addLight(enemy.x, centerY, 52, 0xff4a3a, 1.1, 14);
      }
      drawFrame(renderer.world, atlas, frame, x, y, style);
      const eyeX = enemy.x + enemy.facing * def.halfWidth * 0.35;
      const eyeY = y - def.height * 0.8;
      if (enemy.angle === 0) {
        drawGlow(renderer.fx, renderer.textures, eyeX, eyeY, 6, def.eyeColor, 0.5, 1.6);
      }
      if ((flags & ENEMY_FLAG.burning) !== 0 && Math.random() < 0.25) {
        context.effects.mote(
          enemy.x + (Math.random() * 2 - 1) * def.halfWidth,
          centerY,
          0,
          -34,
          0.4,
          0xff8a3a,
          2,
        );
      }
      if ((flags & ENEMY_FLAG.shocked) !== 0 && Math.random() < 0.4) {
        context.effects.sparks(enemy.x, centerY, 1, 0xfff06a, 80);
      }
      if (def.flying) {
        const ground = this.groundBelow(context, enemy.x, enemy.y + 4);
        if (ground >= 0) {
          const height = ground - enemy.y;
          const spread = def.halfWidth * (1 + Math.min(1, height / 160) * 0.4);
          const shade = resetStyle(context.style);
          shade.color = 0x000000;
          shade.alpha = Math.max(0.12, 0.42 - height / 500);
          shade.glow = 0.25;
          renderer.fx.quad(
            renderer.textures.disc,
            null,
            0,
            0,
            32,
            32,
            enemy.x,
            ground,
            spread * 2,
            5,
            spread,
            2.5,
            shade,
          );
        }
      }
      if (enemy.kind === 'longeye' && (flags & ENEMY_FLAG.windup) !== 0) {
        const pulse = 0.45 + 0.4 * Math.sin(time * 26);
        drawSegment(
          renderer.fx,
          renderer.textures,
          eyeX,
          eyeY,
          enemy.aimX,
          enemy.aimY,
          2,
          0xff2a6d,
          pulse,
          2.4,
        );
        drawGlow(renderer.fx, renderer.textures, enemy.aimX, enemy.aimY, 5, 0xff2a6d, 0.9, 3);
        renderer.addLight(enemy.aimX, enemy.aimY, 26, 0xff2a6d, 0.8, 10);
      }
      if (enemy.hp < 0.999) {
        const width = Math.max(10, def.halfWidth * 2 + 2);
        const barY = y - def.height - 5;
        drawRect(
          renderer.fx,
          renderer.textures,
          x - width / 2 - 1,
          barY - 1,
          width + 2,
          3,
          0x05070d,
          0.8,
        );
        drawRect(
          renderer.fx,
          renderer.textures,
          x - width / 2,
          barY,
          Math.max(1, Math.round(width * enemy.hp)),
          1,
          enemy.hp > 0.4 ? 0xffc83a : 0xff3d4d,
          1,
          false,
          2,
        );
      }
    }
    this.drawCorpses(context);
    this.sweepClock += context.delta;
    if (this.sweepClock > 2) {
      this.sweepClock = 0;
      for (const [id, visual] of this.visuals) {
        if (time - visual.seenAt > 2) {
          this.visuals.delete(id);
        }
      }
    }
  }

  private drawCorpses(context: ViewContext): void {
    let write = 0;
    for (const corpse of this.corpses) {
      corpse.life -= context.delta;
      if (corpse.life <= 0) {
        this.finishCorpse(context, corpse);
        continue;
      }
      const set = spriteSet(context.atlas, `enemy-${corpse.kind}`);
      const frame = set ? animationFrame(set, 'hurt', 1, 'move') : null;
      if (frame) {
        const style = resetStyle(context.style);
        style.flipX = corpse.flipX;
        style.flash = Math.floor(corpse.life * 60) % 2 === 0 ? 1 : 0.4;
        drawFrame(
          context.renderer.world,
          context.atlas,
          frame,
          Math.round(corpse.x + (Math.random() * 2 - 1) * 2),
          Math.round(corpse.y),
          style,
        );
        if (Math.random() < 0.6) {
          context.effects.sparks(
            corpse.x,
            corpse.y - ENEMIES[corpse.kind].height * 0.5,
            2,
            0xfff0b0,
            110,
          );
        }
      }
      this.corpses[write] = corpse;
      write += 1;
    }
    this.corpses.length = write;
  }
}
