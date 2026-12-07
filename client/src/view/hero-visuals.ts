import {
  CORE_HEAL_RADIUS,
  ELEMENT_COLOR,
  HERO_PHYSICS,
  HEROES,
  type HeroId,
} from '@shared/constants';
import { type HeroDerived, meleeMoveFor, meleeMoveTicks } from '@shared/sim';
import type { AtlasFrame, AtlasSpriteSet, HeroCue, HeroState } from '@shared/types';
import { HERO_ACT } from '@shared/types';
import type { SfxId } from '../audio';
import {
  animationFrame,
  drawFrame,
  drawGlow,
  drawRect,
  drawRing,
  drawSegment,
  drawText,
  spriteSet,
} from '../render';
import { playAt, resetStyle, type ViewContext } from './context';
import type { SlashShape } from './effects';

type SwingCue = 'swing1' | 'swing2' | 'swing3' | 'airSwing' | 'dashSwing';

const DEGREES = Math.PI / 180;

function arc(
  inner: number,
  outer: number,
  from: number,
  to: number,
  squash: number,
  offsetY: number,
): SlashShape {
  return {
    kind: 'arc',
    inner,
    outer,
    from: from * DEGREES,
    to: to * DEGREES,
    squash,
    offsetX: 2,
    offsetY,
    length: 0,
    width: 0,
  };
}

function thrust(length: number, width: number, offsetY: number): SlashShape {
  return {
    kind: 'thrust',
    inner: 0,
    outer: 0,
    from: 0,
    to: 0,
    squash: 1,
    offsetX: 6,
    offsetY,
    length,
    width,
  };
}

const SLASHES: Record<HeroId, Record<SwingCue, SlashShape>> = {
  kestrel: {
    swing1: arc(20, 42, -110, 45, 0.92, -22),
    swing2: arc(22, 46, 70, -85, 0.9, -22),
    swing3: arc(22, 54, -140, 75, 0.95, -24),
    airSwing: arc(20, 48, -170, 95, 1, -20),
    dashSwing: thrust(54, 14, -16),
  },
  cinder: {
    swing1: arc(10, 28, -80, 40, 0.9, -22),
    swing2: arc(12, 32, 50, -40, 0.7, -16),
    swing3: thrust(46, 20, -22),
    airSwing: arc(10, 30, -120, 70, 1, -20),
    dashSwing: thrust(38, 16, -16),
  },
  oryx: {
    swing1: thrust(70, 8, -24),
    swing2: arc(40, 70, -34, 42, 0.42, -14),
    swing3: arc(30, 62, 70, -115, 0.95, -24),
    airSwing: arc(36, 68, -50, 70, 0.7, -14),
    dashSwing: thrust(76, 10, -20),
  },
  nettle: {
    swing1: thrust(84, 5, -24),
    swing2: thrust(90, 5, -32),
    swing3: arc(60, 94, -125, 30, 0.6, -24),
    airSwing: arc(50, 80, -150, 60, 0.85, -20),
    dashSwing: thrust(84, 6, -18),
  },
};

const SWING_SOUND: Record<HeroId, Record<SwingCue, SfxId>> = {
  kestrel: {
    swing1: 'swing1',
    swing2: 'swing2',
    swing3: 'swing3',
    airSwing: 'swing2',
    dashSwing: 'swing3',
  },
  cinder: {
    swing1: 'swing1',
    swing2: 'swing2',
    swing3: 'swingHeavy',
    airSwing: 'swing1',
    dashSwing: 'swing2',
  },
  oryx: {
    swing1: 'spearThrust',
    swing2: 'swing2',
    swing3: 'swingHeavy',
    airSwing: 'swing2',
    dashSwing: 'spearThrust',
  },
  nettle: {
    swing1: 'whipCrack',
    swing2: 'whipCrack',
    swing3: 'swing3',
    airSwing: 'whipCrack',
    dashSwing: 'whipCrack',
  },
};

const SKILL_SOUND: Record<string, SfxId> = {
  galeRush: 'skillGaleRush',
  skybreak: 'skillSkybreak',
  suppressor: 'skillSuppressor',
  shrapnelCharge: 'skillShrapnel',
  lanceDrive: 'skillLanceDrive',
  vaultBreaker: 'skillVaultBreaker',
  reel: 'skillReel',
  maelstrom: 'skillMaelstrom',
};

interface HeroVisual {
  hurtFlash: number;
  ghostClock: number;
  runClock: number;
  lastFrame: AtlasFrame | null;
  freeze: number;
  chargeClock: number;
}

function clipFrame(set: AtlasSpriteSet, animation: string, index: number): AtlasFrame | null {
  const clip = set.animations[animation] ?? set.animations.idle;
  if (!clip || clip.frames.length === 0) {
    return set.frames[0] ?? null;
  }
  return set.frames[clip.frames[Math.max(0, Math.min(clip.frames.length - 1, index))]] ?? null;
}

function clipLength(set: AtlasSpriteSet, animation: string): number {
  return set.animations[animation]?.frames.length ?? 1;
}

export class HeroVisuals {
  private readonly visuals: HeroVisual[] = [0, 1, 2, 3].map(() => ({
    hurtFlash: 0,
    ghostClock: 0,
    runClock: 0,
    lastFrame: null,
    freeze: 0,
    chargeClock: 0,
  }));

  freeze(slot: number, seconds: number): void {
    this.visuals[slot].freeze = Math.max(this.visuals[slot].freeze, seconds);
  }

  private poseFrame(
    context: ViewContext,
    set: AtlasSpriteSet,
    hero: HeroState,
    derived: HeroDerived,
    visual: HeroVisual,
  ): AtlasFrame | null {
    const tick = hero.actTick;
    const move = meleeMoveFor(hero, derived);
    if (move) {
      const name =
        hero.act === HERO_ACT.attack1
          ? 'attack1'
          : hero.act === HERO_ACT.attack2
            ? 'attack2'
            : hero.act === HERO_ACT.attack3
              ? 'attack3'
              : hero.act === HERO_ACT.airSlash
                ? 'airSlash'
                : 'dashSlash';
      const length = clipLength(set, name);
      if (tick < move.startupTicks || length === 1) {
        return clipFrame(set, name, 0);
      }
      const rest = meleeMoveTicks(move) - move.startupTicks;
      const progress = (tick - move.startupTicks) / Math.max(1, rest * 0.55);
      return clipFrame(set, name, 1 + Math.min(length - 2, Math.floor(progress * (length - 1))));
    }
    switch (hero.act) {
      case HERO_ACT.run:
        return animationFrame(set, 'run', visual.runClock);
      case HERO_ACT.dash:
      case HERO_ACT.airDash:
        return clipFrame(set, 'dash', tick < 5 ? 0 : 1);
      case HERO_ACT.jump:
        return clipFrame(set, 'jump', hero.vy < -2.5 ? 0 : 1);
      case HERO_ACT.fall:
        return clipFrame(set, 'fall', Math.floor(context.time * 8) % clipLength(set, 'fall'));
      case HERO_ACT.wallSlide:
        return clipFrame(set, 'wallSlide', 0);
      case HERO_ACT.wallJump:
        return clipFrame(set, 'wallJump', 0);
      case HERO_ACT.skill1:
      case HERO_ACT.skill2: {
        const index = hero.act === HERO_ACT.skill1 ? 0 : 1;
        const name = index === 0 ? 'skill1' : 'skill2';
        const skill = derived.def.skills[index];
        const length = clipLength(set, name);
        if (skill.id === 'skybreak' || skill.id === 'vaultBreaker') {
          return clipFrame(set, name, Math.min(length - 1, hero.skillPhase));
        }
        if (skill.id === 'maelstrom' || skill.id === 'suppressor') {
          return clipFrame(
            set,
            name,
            tick < 6 ? 0 : 1 + (Math.floor(tick / 4) % Math.max(1, length - 1)),
          );
        }
        return clipFrame(
          set,
          name,
          Math.min(length - 1, Math.floor((tick / skill.durationTicks) * length)),
        );
      }
      case HERO_ACT.hurt:
        return clipFrame(set, 'hurt', tick < 8 ? 0 : 1);
      case HERO_ACT.down:
        return clipFrame(set, 'down', tick < 14 ? 0 : 1);
      case HERO_ACT.victory:
        return animationFrame(set, 'victory', context.time * 0.5);
      default:
        break;
    }
    if (hero.shootPose > 0) {
      return clipFrame(set, 'shoot', hero.shootPose > 8 ? 0 : 1);
    }
    if (hero.charge >= derived.chargeLevel1Ticks) {
      return animationFrame(set, 'charge', context.time);
    }
    return animationFrame(set, 'idle', context.time);
  }

  draw(
    context: ViewContext,
    hero: HeroState,
    derived: HeroDerived,
    name: string,
    isLocal: boolean,
    tagLift: number,
  ): void {
    if (!hero.active) {
      return;
    }
    const { renderer, atlas, effects } = context;
    const visual = this.visuals[hero.slot];
    const def = derived.def;
    const set = spriteSet(atlas, `hero-${def.id}`);
    if (!set) {
      return;
    }
    const x = Math.round(hero.x);
    const y = Math.round(hero.y);
    const centerY = y - HERO_PHYSICS.height * 0.55;
    visual.runClock += context.delta * (hero.act === HERO_ACT.run ? 1 : 0);
    if (visual.hurtFlash > 0) {
      visual.hurtFlash -= context.delta;
    }
    let frame = this.poseFrame(context, set, hero, derived, visual);
    if (visual.freeze > 0 && visual.lastFrame) {
      visual.freeze -= context.delta;
      frame = visual.lastFrame;
    }
    if (!frame) {
      return;
    }
    visual.lastFrame = frame;
    effects.anchorSlashes(hero.slot, hero.x, hero.y);
    const flipX = hero.facing === -1;
    const down = hero.act === HERO_ACT.down;
    const rushing =
      hero.act === HERO_ACT.dash ||
      hero.act === HERO_ACT.airDash ||
      hero.act === HERO_ACT.dashSlash ||
      ((hero.act === HERO_ACT.skill1 || hero.act === HERO_ACT.skill2) && Math.abs(hero.vx) > 3);
    if (rushing) {
      visual.ghostClock += context.delta;
      if (visual.ghostClock > 0.045) {
        visual.ghostClock = 0;
        effects.ghost(frame, x, y, flipX, def.color, 0.22);
      }
    }
    const blink =
      hero.invuln > 0 &&
      hero.act !== HERO_ACT.hurt &&
      !down &&
      Math.floor(context.time * 30) % 2 === 0;
    const style = resetStyle(context.style);
    style.flipX = flipX;
    style.flash = hero.act === HERO_ACT.hurt && hero.actTick < 5 ? 1 : 0;
    style.color = down ? 0x70788c : 0xffffff;
    style.glow = down ? 0.1 : 0.55;
    if (!blink) {
      drawFrame(renderer.world, atlas, frame, x, y, style);
    }
    if (!down) {
      renderer.addLight(hero.x, centerY, 46, def.color, 0.32, 22);
      const core = context.stageDef.core;
      const nearCore =
        (hero.x - core.x) ** 2 + (hero.y - core.y) ** 2 <= CORE_HEAL_RADIUS * CORE_HEAL_RADIUS;
      if (nearCore && hero.hp < hero.maxHp && Math.random() < 0.22) {
        effects.mote(
          hero.x + (Math.random() * 2 - 1) * 9,
          hero.y - Math.random() * 20,
          0,
          -30,
          0.6,
          0x7dffb0,
          1.8,
        );
      }
      this.drawCharge(context, hero, derived, visual, centerY);
      this.drawSkillAura(context, hero, derived, centerY);
    } else {
      this.drawBeacon(context, hero, def.color);
    }
    const tagY = y - HERO_PHYSICS.height - 16 - tagLift;
    drawText(renderer.fx, context.font, name, x, tagY, def.color, isLocal ? 1 : 0.8, 'center');
    if (!down) {
      const width = 18;
      const filled = Math.round((hero.hp / hero.maxHp) * width);
      drawRect(
        renderer.fx,
        renderer.textures,
        x - width / 2 - 1,
        tagY + 10,
        width + 2,
        3,
        0x05070d,
        0.85,
      );
      drawRect(
        renderer.fx,
        renderer.textures,
        x - width / 2,
        tagY + 11,
        filled,
        1,
        hero.hp / hero.maxHp > 0.3 ? 0x7dffb0 : 0xff3d4d,
        1,
        false,
        2,
      );
    }
  }

  private drawBeacon(context: ViewContext, hero: HeroState, color: number): void {
    const { renderer, atlas, effects } = context;
    const field = spriteSet(atlas, 'field');
    const flicker = 0.55 + 0.45 * Math.sin(context.time * 17) * Math.sin(context.time * 5.3);
    if (field) {
      const frame = animationFrame(field, 'beacon', 0);
      if (frame) {
        const style = resetStyle(context.style);
        style.glow = 0.3 + flicker * 0.7;
        drawFrame(renderer.world, atlas, frame, Math.round(hero.x) + 12, Math.round(hero.y), style);
      }
    }
    renderer.addLight(hero.x + 12, hero.y - 20, 60, color, 0.5 + flicker * 0.5, 20);
    drawGlow(
      renderer.fx,
      renderer.textures,
      hero.x + 12,
      hero.y - 22,
      9,
      color,
      0.5 + flicker * 0.4,
      2,
    );
    drawSegment(
      renderer.fx,
      renderer.textures,
      hero.x + 12,
      hero.y - 22,
      hero.x + 12,
      hero.y - 150,
      3,
      color,
      0.18 + flicker * 0.14,
      1.5,
    );
    if (hero.reviveProgress > 0) {
      const progress = Math.min(1, hero.reviveProgress / 120);
      drawRing(
        renderer.fx,
        renderer.textures,
        hero.x,
        hero.y - 2,
        22 - progress * 8,
        color,
        0.5 + progress * 0.5,
        0.4,
      );
      if (Math.random() < 0.3) {
        effects.mote(hero.x + (Math.random() * 2 - 1) * 16, hero.y, 0, -40, 0.5, color, 2);
      }
    }
  }

  private drawCharge(
    context: ViewContext,
    hero: HeroState,
    derived: HeroDerived,
    visual: HeroVisual,
    centerY: number,
  ): void {
    if (hero.charge < 12) {
      return;
    }
    const { renderer, effects } = context;
    const full = hero.charge >= derived.chargeLevel2Ticks;
    const level1 = hero.charge >= derived.chargeLevel1Ticks;
    const chip = derived.loadout.chip;
    const color =
      full && chip !== 'none' ? ELEMENT_COLOR[chip] : level1 ? derived.def.color : 0xdff6ff;
    const handX = hero.x + hero.facing * 10;
    const handY = centerY - 2;
    const pulse = full
      ? 0.75 + 0.25 * Math.sin(context.time * 34)
      : 0.6 + 0.4 * Math.sin(context.time * 18);
    const radius = full ? 15 : level1 ? 10 : 5 + (hero.charge / derived.chargeLevel1Ticks) * 4;
    drawGlow(
      renderer.fx,
      renderer.textures,
      handX,
      handY,
      radius * pulse,
      color,
      0.85,
      full ? 3 : 2,
    );
    drawGlow(renderer.fx, renderer.textures, handX, handY, radius * 0.4, 0xffffff, 0.9, 3);
    renderer.addLight(
      handX,
      handY,
      full ? 96 : level1 ? 70 : 44,
      color,
      (full ? 1.3 : level1 ? 0.9 : 0.5) * pulse,
      18,
    );
    visual.chargeClock += context.delta;
    if (visual.chargeClock > (full ? 0.03 : 0.07)) {
      visual.chargeClock = 0;
      const angle = Math.random() * Math.PI * 2;
      const distance = 18 + Math.random() * 14;
      effects.mote(
        handX + Math.cos(angle) * distance,
        handY + Math.sin(angle) * distance,
        -Math.cos(angle) * distance * 3.4,
        -Math.sin(angle) * distance * 3.4,
        0.26,
        color,
        full ? 2.6 : 1.8,
      );
    }
  }

  private drawSkillAura(
    context: ViewContext,
    hero: HeroState,
    derived: HeroDerived,
    centerY: number,
  ): void {
    if (hero.act !== HERO_ACT.skill1 && hero.act !== HERO_ACT.skill2) {
      return;
    }
    const { renderer, effects } = context;
    const skill = derived.def.skills[hero.act === HERO_ACT.skill1 ? 0 : 1];
    const chip = derived.loadout.chip;
    const color = chip !== 'none' ? ELEMENT_COLOR[chip] : derived.def.color;
    renderer.addLight(hero.x, centerY, 90, color, 1, 22);
    if (skill.id === 'maelstrom') {
      const spin = context.time * 18;
      for (let lash = 0; lash < 2; lash += 1) {
        const angle = spin + lash * Math.PI;
        const tipX = hero.x + Math.cos(angle) * skill.radius;
        const tipY = centerY + Math.sin(angle) * skill.radius * 0.5;
        drawSegment(
          renderer.fx,
          renderer.textures,
          hero.x,
          centerY,
          tipX,
          tipY,
          3,
          color,
          0.85,
          2.4,
        );
        drawGlow(renderer.fx, renderer.textures, tipX, tipY, 6, color, 0.9, 3);
      }
      drawRing(renderer.fx, renderer.textures, hero.x, centerY + 6, skill.radius, color, 0.35, 0.5);
    } else if (skill.id === 'reel' && hero.actTick >= 4 && hero.actTick < 20) {
      const reach = skill.reach * Math.min(1, (hero.actTick - 4) / 5);
      const endX = hero.x + hero.facing * reach;
      drawSegment(
        renderer.fx,
        renderer.textures,
        hero.x,
        centerY,
        endX,
        centerY - 6,
        3,
        color,
        0.9,
        2.6,
      );
      drawGlow(renderer.fx, renderer.textures, endX, centerY - 6, 7, color, 0.9, 3);
    } else if ((skill.id === 'galeRush' || skill.id === 'lanceDrive') && Math.random() < 0.7) {
      effects.sparks(hero.x - hero.facing * 10, centerY, 1, color, 60, -hero.facing, 0.5);
    } else if (skill.id === 'skybreak' && hero.skillPhase === 1) {
      drawSegment(
        renderer.fx,
        renderer.textures,
        hero.x,
        hero.y - 60,
        hero.x,
        hero.y + 4,
        8,
        color,
        0.7,
        2.6,
      );
    }
  }

  cue(
    context: ViewContext,
    slot: number,
    heroId: HeroId,
    cue: HeroCue,
    x: number,
    y: number,
    facing: number,
    isLocal: boolean,
  ): void {
    const { effects } = context;
    const def = HEROES[heroId];
    const centerY = y - HERO_PHYSICS.height * 0.55;
    switch (cue) {
      case 'swing1':
      case 'swing2':
      case 'swing3':
      case 'airSwing':
      case 'dashSwing': {
        const color = heroId === 'cinder' ? 0xffa23a : def.color;
        effects.slash(
          SLASHES[heroId][cue],
          x,
          y,
          facing,
          color,
          cue === 'swing3' ? 0.2 : 0.15,
          slot,
        );
        playAt(context, SWING_SOUND[heroId][cue], x);
        break;
      }
      case 'jump':
        effects.smoke(x, y, 2, 0x8a8fa0, 8);
        playAt(context, 'jump', x, 0.7);
        break;
      case 'land':
        effects.smoke(x, y, 3, 0x8a8fa0, 6);
        playAt(context, 'land', x, 0.6);
        break;
      case 'dash':
        effects.smoke(x - facing * 6, y, 4, 0x9aa0b4, 5);
        effects.sparks(x - facing * 4, y - 2, 3, def.color, 70, -facing, 0.5);
        playAt(context, 'dash', x);
        break;
      case 'airDash':
        effects.ring(x - facing * 6, centerY, 4, 16, def.color, 0.2);
        playAt(context, 'airDash', x);
        break;
      case 'wallKick':
        effects.sparks(x - facing * 8, centerY, 5, 0xfff0b0, 90, facing, 0.7);
        playAt(context, 'wallKick', x);
        break;
      case 'shot':
        effects.flash(x + facing * 16, centerY, 36, def.color, 0.9, 0.08);
        playAt(context, 'shot', x, 0.8);
        break;
      case 'chargedShot1':
        effects.flash(x + facing * 16, centerY, 60, def.color, 1.3, 0.12);
        effects.ring(x + facing * 14, centerY, 3, 14, def.color, 0.16);
        playAt(context, 'chargedShot1', x);
        break;
      case 'chargedShot2':
        effects.flash(x + facing * 16, centerY, 110, 0xffffff, 1.9, 0.18);
        effects.ring(x + facing * 14, centerY, 4, 26, def.color, 0.22);
        effects.sparks(x + facing * 14, centerY, 10, def.color, 150, facing, 0.9);
        context.camera.addShake(isLocal ? 0.3 : 0.12);
        playAt(context, 'chargedShot2', x);
        break;
      case 'skill1':
      case 'skill2': {
        const skill = def.skills[cue === 'skill1' ? 0 : 1];
        effects.ring(x, centerY, 6, 30, def.color, 0.25);
        effects.flash(x, centerY, 90, def.color, 1.2, 0.2);
        playAt(context, SKILL_SOUND[skill.id] ?? 'swingHeavy', x);
        break;
      }
      case 'skillImpact':
        effects.ring(x, y - 2, 8, 60, def.color, 0.3, 0.4);
        effects.sparks(x, y - 4, 14, 0xfff0b0, 190);
        context.camera.addShake(isLocal ? 0.5 : 0.2);
        playAt(context, 'skillImpact', x);
        break;
      case 'hurt':
        effects.sparks(x, centerY, 8, 0xff6a5a, 130);
        context.camera.addShake(isLocal ? 0.45 : 0.1);
        playAt(context, 'heroHurt', x);
        break;
      case 'down':
        effects.flash(x, centerY, 120, 0xff3d4d, 1.6, 0.4);
        effects.ring(x, centerY, 6, 50, 0xff3d4d, 0.4);
        context.camera.addShake(isLocal ? 0.7 : 0.25);
        playAt(context, 'heroDown', x);
        break;
      case 'revive':
        effects.ring(x, y - 2, 10, 46, def.color, 0.4, 0.4);
        effects.flash(x, centerY, 110, def.color, 1.5, 0.35);
        playAt(context, 'revive', x);
        break;
      case 'respawn':
        effects.ring(x, centerY, 30, 6, def.color, 0.35);
        playAt(context, 'respawn', x);
        break;
    }
  }
}
