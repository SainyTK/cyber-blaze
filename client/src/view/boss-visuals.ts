import { BOSS_DEATH_TICKS, BOSSES } from '@shared/constants';
import type { AtlasFrame, BossView } from '@shared/types';
import { animationFrame, drawFrame, drawGlow, drawRing, drawSegment, spriteSet } from '../render';
import { playAt, resetStyle, type ViewContext } from './context';

const FLASH_SECONDS = 0.08;

export class BossVisuals {
  private flash = 0;
  private flashStrength = 0;
  private deathClock = 0;
  private stepClock = 0;

  hit(heavy: boolean): void {
    this.flash = heavy ? FLASH_SECONDS * 1.6 : FLASH_SECONDS * 0.7;
    this.flashStrength = heavy ? 0.8 : 0.38;
  }

  reset(): void {
    this.flash = 0;
    this.deathClock = 0;
  }

  draw(context: ViewContext, boss: BossView | null): void {
    if (!boss) {
      return;
    }
    const { renderer, atlas, effects } = context;
    const def = BOSSES[boss.boss];
    const set = spriteSet(atlas, `boss-${boss.boss}`);
    if (!set) {
      return;
    }
    if (this.flash > 0) {
      this.flash -= context.delta;
    }
    const centerY = boss.y - def.height * 0.5;
    const eyeX = boss.x + boss.facing * def.halfWidth * 0.5;
    const eyeY = boss.y - def.height * 0.72;
    let animation = 'idle';
    let offsetX = 0;
    let offsetY = 0;
    let flash = this.flash > 0 ? this.flashStrength : 0;
    let scale = 1;
    const style = resetStyle(context.style);
    switch (boss.anim) {
      case 'intro': {
        animation = 'roar';
        const rise = Math.min(1, boss.animTick / 50);
        offsetY = (1 - rise) * 26;
        flash = Math.max(flash, (1 - rise) * 0.8);
        if (boss.animTick % 20 === 0) {
          effects.ring(boss.x, centerY, 20, def.halfWidth * 2.6, def.accent, 0.5);
        }
        break;
      }
      case 'move':
        this.stepClock += context.delta;
        animation = Math.floor(this.stepClock * 3.2) % 2 === 0 ? 'move' : 'idle';
        offsetY = Math.abs(Math.sin(this.stepClock * 10)) * -2;
        break;
      case 'windup': {
        animation = boss.pose === 'a' ? 'windupA' : 'windupB';
        offsetX = Math.sin(context.time * 70) * 1.5;
        const charge = Math.min(1, boss.animTick / 40);
        const pulse = 0.5 + 0.5 * Math.sin(context.time * (10 + charge * 30));
        flash = Math.max(flash, pulse * 0.35 * charge);
        drawGlow(
          renderer.fx,
          renderer.textures,
          eyeX,
          eyeY,
          10 + charge * 18,
          def.accent,
          0.6 + pulse * 0.4,
          3,
        );
        renderer.addLight(eyeX, eyeY, 90 + charge * 70, def.accent, 0.8 + charge * 1.2, 26);
        if (Math.random() < 0.5) {
          const angle = Math.random() * Math.PI * 2;
          effects.mote(
            eyeX + Math.cos(angle) * 40,
            eyeY + Math.sin(angle) * 40,
            -Math.cos(angle) * 130,
            -Math.sin(angle) * 130,
            0.3,
            def.accent,
            2.6,
          );
        }
        break;
      }
      case 'strike':
        animation = boss.pose === 'a' ? 'strikeA' : 'strikeB';
        offsetX = boss.facing * Math.max(0, 6 - boss.animTick);
        break;
      case 'stagger':
        animation = 'stagger';
        offsetX = Math.sin(context.time * 50) * 2;
        if (Math.random() < 0.5) {
          effects.sparks(
            boss.x + (Math.random() * 2 - 1) * def.halfWidth,
            centerY + (Math.random() * 2 - 1) * def.height * 0.3,
            2,
            0xfff0b0,
            130,
          );
        }
        break;
      case 'roar':
        animation = 'roar';
        offsetX = Math.sin(context.time * 60) * 2;
        scale = 1 + Math.sin(Math.min(1, boss.animTick / 30) * Math.PI) * 0.04;
        if (boss.animTick % 16 === 1) {
          effects.ring(boss.x, centerY, 16, def.halfWidth * 3.4, def.accent, 0.5);
          context.camera.addShake(0.4);
        }
        renderer.addLight(boss.x, centerY, 220, def.accent, 1.4, 30);
        break;
      case 'dying': {
        animation = 'stagger';
        offsetX = Math.sin(context.time * 80) * 3;
        const progress = boss.animTick / BOSS_DEATH_TICKS;
        flash = Math.floor(context.time * (12 + progress * 20)) % 2 === 0 ? 0.9 : 0.1;
        this.deathClock -= context.delta;
        if (this.deathClock <= 0) {
          this.deathClock = 0.16 - progress * 0.1;
          const burstX = boss.x + (Math.random() * 2 - 1) * def.halfWidth;
          const burstY = centerY + (Math.random() * 2 - 1) * def.height * 0.45;
          effects.explosion(
            burstX,
            burstY,
            16 + Math.random() * 16,
            def.accent,
            spriteSet(atlas, 'scrap')?.frames ?? [],
          );
          context.camera.addShake(0.25);
          playAt(context, 'explosionLarge', burstX, 0.7);
        }
        break;
      }
      default:
        offsetY = Math.sin(context.time * 2.2) * 1.5;
        break;
    }
    const frame: AtlasFrame | null = animationFrame(set, animation, 0, 'idle');
    if (!frame) {
      return;
    }
    style.flipX = boss.facing === -1;
    style.flash = flash;
    style.glow = 0.6;
    if (boss.desperation) {
      style.color = Math.floor(context.time * 8) % 2 === 0 ? 0xffd0c0 : 0xffffff;
    }
    drawFrame(
      renderer.world,
      atlas,
      frame,
      Math.round(boss.x + offsetX),
      Math.round(boss.y + offsetY),
      style,
      scale,
      scale,
    );
    drawGlow(renderer.fx, renderer.textures, eyeX, eyeY, 9, def.eyeColor, 0.6, 2.2);
    renderer.addLight(eyeX, eyeY, 80, def.eyeColor, 0.7, 24);
    if (boss.desperation) {
      renderer.addLight(
        boss.x,
        centerY,
        180,
        0xff3b30,
        0.6 + 0.3 * Math.sin(context.time * 12),
        30,
      );
    }
    if (boss.siphoning) {
      const core = context.stageDef.core;
      const targetX = core.x;
      const targetY = core.y - 44;
      const steps = 10;
      let previousX = eyeX;
      let previousY = eyeY;
      for (let step = 1; step <= steps; step += 1) {
        const t = step / steps;
        const sway = Math.sin(t * Math.PI) * Math.sin(context.time * 9 + t * 10) * 10;
        const x = eyeX + (targetX - eyeX) * t;
        const y = eyeY + (targetY - eyeY) * t + sway;
        drawSegment(
          renderer.fx,
          renderer.textures,
          previousX,
          previousY,
          x,
          y,
          6,
          0xff3b30,
          0.6,
          2.2,
        );
        drawSegment(
          renderer.fx,
          renderer.textures,
          previousX,
          previousY,
          x,
          y,
          2,
          0xffe08a,
          1,
          3.4,
        );
        previousX = x;
        previousY = y;
      }
      const flow = (context.time * 1.6) % 1;
      drawGlow(
        renderer.fx,
        renderer.textures,
        targetX + (eyeX - targetX) * flow,
        targetY + (eyeY - targetY) * flow,
        7,
        0xffe08a,
        0.9,
        3,
      );
      drawRing(
        renderer.fx,
        renderer.textures,
        targetX,
        targetY,
        26 + Math.sin(context.time * 12) * 3,
        0xff3b30,
        0.8,
      );
      renderer.addLight(targetX, targetY, 110, 0xff3b30, 1.2, 24);
    }
  }
}
