import { DEFAULT_STYLE, QuadBatch, type QuadStyle } from './batch';
import { createProgram, type ShaderProgram } from './gl/program';
import { createTarget, deleteTarget, type RenderTarget, type TargetFormat } from './gl/target';
import type { Texture } from './gl/texture';
import { createProceduralTextures, type ProceduralTextures } from './procedural';
import {
  BACKGROUND_FRAGMENT,
  BLOOM_EXTRACT_FRAGMENT,
  BLUR_FRAGMENT,
  COMPOSITE_FRAGMENT,
  FOG_FRAGMENT,
  LIGHTING_FRAGMENT,
  MAX_FOG_LIGHTS,
  MAX_LIGHTS,
  SCREEN_ATTRIBUTES,
  SCREEN_VERTEX,
} from './shaders/screen';
import { FX_FRAGMENT, GBUFFER_FRAGMENT, SPRITE_ATTRIBUTES, SPRITE_VERTEX } from './shaders/sprite';

const WORLD_QUAD_CAPACITY = 6000;
const FX_QUAD_CAPACITY = 10000;
const LIGHT_POOL = 96;
const BLOOM_THRESHOLD = 0.9;

export interface FrameSetup {
  viewWidth: number;
  viewHeight: number;
  outputScale: number;
  cameraX: number;
  cameraY: number;
  time: number;
  ambient: number;
  ambientIntensity: number;
  keyLight: number;
  keyLightIntensity: number;
  keyLightAngle: number;
  backgroundLight: number;
  darkness: number;
  drain: number;
  flash: number;
  flashColor: number;
  crt: number;
  bloom: number;
}

type BackgroundOp =
  | {
      kind: 'layer';
      texture: Texture;
      u: number;
      v: number;
      uSpan: number;
      vSpan: number;
      tint: number;
      alpha: number;
    }
  | {
      kind: 'fog';
      color: number;
      density: number;
      bandStart: number;
      bandEnd: number;
      scrollX: number;
      scrollY: number;
    };

interface Light {
  x: number;
  y: number;
  height: number;
  radius: number;
  red: number;
  green: number;
  blue: number;
  weight: number;
  color: number;
  intensity: number;
}

function channel(color: number, shift: number): number {
  return ((color >> shift) & 0xff) / 255;
}

export class Renderer {
  readonly gl: WebGL2RenderingContext;
  readonly world: QuadBatch;
  readonly fx: QuadBatch;
  readonly textures: ProceduralTextures;
  readonly maxTextureSize: number;
  private readonly canvas: HTMLCanvasElement;
  private readonly gbufferProgram: ShaderProgram;
  private readonly fxProgram: ShaderProgram;
  private readonly backgroundProgram: ShaderProgram;
  private readonly fogProgram: ShaderProgram;
  private readonly lightingProgram: ShaderProgram;
  private readonly extractProgram: ShaderProgram;
  private readonly blurProgram: ShaderProgram;
  private readonly compositeProgram: ShaderProgram;
  private readonly screenArray: WebGLVertexArrayObject;
  private readonly hdr: boolean;
  private readonly lights: Light[] = [];
  private lightCount = 0;
  private readonly backgroundOps: BackgroundOp[] = [];
  private readonly lightPositions = new Float32Array(MAX_LIGHTS * 4);
  private readonly lightColors = new Float32Array(MAX_LIGHTS * 4);
  private gbuffer: RenderTarget | null = null;
  private background: RenderTarget | null = null;
  private lit: RenderTarget | null = null;
  private bloomNear: [RenderTarget, RenderTarget] | null = null;
  private bloomFar: [RenderTarget, RenderTarget] | null = null;
  private setup: FrameSetup | null = null;
  private readonly glowStyle: QuadStyle = { ...DEFAULT_STYLE, additive: true };

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    if (!gl) {
      throw new Error('WebGL2 is not available in this browser');
    }
    this.gl = gl;
    this.canvas = canvas;
    this.hdr =
      gl.getExtension('EXT_color_buffer_float') !== null ||
      gl.getExtension('EXT_color_buffer_half_float') !== null;
    this.maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    this.world = new QuadBatch(gl, WORLD_QUAD_CAPACITY);
    this.fx = new QuadBatch(gl, FX_QUAD_CAPACITY);
    this.textures = createProceduralTextures(gl);
    const spriteUniforms = ['uViewSize', 'uCamera', 'uAlbedo', 'uNormal'];
    this.gbufferProgram = createProgram(
      gl,
      SPRITE_VERTEX,
      GBUFFER_FRAGMENT,
      SPRITE_ATTRIBUTES,
      spriteUniforms,
    );
    this.fxProgram = createProgram(
      gl,
      SPRITE_VERTEX,
      FX_FRAGMENT,
      SPRITE_ATTRIBUTES,
      spriteUniforms,
    );
    this.backgroundProgram = createProgram(
      gl,
      SCREEN_VERTEX,
      BACKGROUND_FRAGMENT,
      SCREEN_ATTRIBUTES,
      ['uLayer', 'uRect', 'uTint'],
    );
    this.fogProgram = createProgram(gl, SCREEN_VERTEX, FOG_FRAGMENT, SCREEN_ATTRIBUTES, [
      'uNoise',
      'uViewSize',
      'uFogColor',
      'uDensity',
      'uScroll',
      'uBand',
      'uLightCount',
      'uLightPosRadius',
      'uLightColor',
    ]);
    this.lightingProgram = createProgram(gl, SCREEN_VERTEX, LIGHTING_FRAGMENT, SCREEN_ATTRIBUTES, [
      'uAlbedo',
      'uNormal',
      'uBackground',
      'uViewSize',
      'uAmbient',
      'uKeyColor',
      'uKeyDirection',
      'uBackgroundLight',
      'uDarkness',
      'uLightCount',
      'uLightPosRadius',
      'uLightColor',
    ]);
    this.extractProgram = createProgram(
      gl,
      SCREEN_VERTEX,
      BLOOM_EXTRACT_FRAGMENT,
      SCREEN_ATTRIBUTES,
      ['uSource', 'uThreshold'],
    );
    this.blurProgram = createProgram(gl, SCREEN_VERTEX, BLUR_FRAGMENT, SCREEN_ATTRIBUTES, [
      'uSource',
      'uStep',
    ]);
    this.compositeProgram = createProgram(
      gl,
      SCREEN_VERTEX,
      COMPOSITE_FRAGMENT,
      SCREEN_ATTRIBUTES,
      [
        'uScene',
        'uBloomNear',
        'uBloomFar',
        'uSourceSize',
        'uOutputSize',
        'uTime',
        'uCrt',
        'uBloom',
        'uDrain',
        'uFlash',
        'uFlashColor',
      ],
    );
    const screenArray = gl.createVertexArray();
    const screenBuffer = gl.createBuffer();
    if (!screenArray || !screenBuffer) {
      throw new Error('Could not create screen geometry');
    }
    this.screenArray = screenArray;
    gl.bindVertexArray(screenArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, screenBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    for (let index = 0; index < LIGHT_POOL; index += 1) {
      this.lights.push({
        x: 0,
        y: 0,
        height: 0,
        radius: 0,
        red: 0,
        green: 0,
        blue: 0,
        weight: 0,
        color: 0,
        intensity: 0,
      });
    }
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
  }

  begin(setup: FrameSetup): void {
    this.setup = setup;
    this.world.reset();
    this.fx.reset();
    this.lightCount = 0;
    this.backgroundOps.length = 0;
    this.ensureTargets(setup.viewWidth, setup.viewHeight);
  }

  addLayer(
    texture: Texture,
    scrollX: number,
    top: number,
    tint: number,
    alpha: number,
    scale = 1,
  ): void {
    const setup = this.setup;
    if (!setup) {
      return;
    }
    const width = texture.width * scale;
    const height = texture.height * scale;
    this.backgroundOps.push({
      kind: 'layer',
      texture,
      u: scrollX / width,
      v: -top / height,
      uSpan: setup.viewWidth / width,
      vSpan: setup.viewHeight / height,
      tint,
      alpha,
    });
  }

  addFog(
    color: number,
    density: number,
    bandStart: number,
    bandEnd: number,
    scrollX: number,
    scrollY: number,
  ): void {
    this.backgroundOps.push({ kind: 'fog', color, density, bandStart, bandEnd, scrollX, scrollY });
  }

  addLight(
    x: number,
    y: number,
    radius: number,
    color: number,
    intensity: number,
    height = 26,
  ): void {
    const setup = this.setup;
    if (!setup || intensity <= 0.01 || radius <= 1) {
      return;
    }
    const viewX = x - setup.cameraX;
    const viewY = y - setup.cameraY;
    if (
      viewX < -radius ||
      viewX > setup.viewWidth + radius ||
      viewY < -radius ||
      viewY > setup.viewHeight + radius
    ) {
      return;
    }
    if (this.lightCount >= LIGHT_POOL) {
      return;
    }
    const light = this.lights[this.lightCount];
    this.lightCount += 1;
    light.x = viewX;
    light.y = viewY;
    light.height = height;
    light.radius = radius;
    light.color = color;
    light.intensity = intensity;
    light.red = channel(color, 16) * intensity;
    light.green = channel(color, 8) * intensity;
    light.blue = channel(color, 0) * intensity;
    light.weight = intensity * radius;
  }

  render(): void {
    const setup = this.setup;
    const gbuffer = this.gbuffer;
    const background = this.background;
    const lit = this.lit;
    const bloomNear = this.bloomNear;
    const bloomFar = this.bloomFar;
    if (!setup || !gbuffer || !background || !lit || !bloomNear || !bloomFar) {
      return;
    }
    const gl = this.gl;
    const active = this.prepareLights(setup);
    this.world.upload();
    this.fx.upload();

    gl.bindFramebuffer(gl.FRAMEBUFFER, background.framebuffer);
    gl.viewport(0, 0, background.width, background.height);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(this.screenArray);
    for (const op of this.backgroundOps) {
      this.drawBackgroundOp(op, setup, active);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, gbuffer.framebuffer);
    gl.viewport(0, 0, gbuffer.width, gbuffer.height);
    gl.disable(gl.BLEND);
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
    gl.clearBufferfv(gl.COLOR, 1, [0.5, 0.5, 0, 0]);
    this.drawBatch(this.world, this.gbufferProgram, setup, this.textures.flatNormal);

    gl.bindFramebuffer(gl.FRAMEBUFFER, lit.framebuffer);
    gl.viewport(0, 0, lit.width, lit.height);
    gl.bindVertexArray(this.screenArray);
    const lighting = this.lightingProgram;
    gl.useProgram(lighting.program);
    this.bindTexture(0, gbuffer.textures[0]);
    this.bindTexture(1, gbuffer.textures[1]);
    this.bindTexture(2, background.textures[0]);
    gl.uniform1i(lighting.uniforms.uAlbedo, 0);
    gl.uniform1i(lighting.uniforms.uNormal, 1);
    gl.uniform1i(lighting.uniforms.uBackground, 2);
    gl.uniform2f(lighting.uniforms.uViewSize, setup.viewWidth, setup.viewHeight);
    gl.uniform3f(
      lighting.uniforms.uAmbient,
      channel(setup.ambient, 16) * setup.ambientIntensity,
      channel(setup.ambient, 8) * setup.ambientIntensity,
      channel(setup.ambient, 0) * setup.ambientIntensity,
    );
    gl.uniform3f(
      lighting.uniforms.uKeyColor,
      channel(setup.keyLight, 16) * setup.keyLightIntensity,
      channel(setup.keyLight, 8) * setup.keyLightIntensity,
      channel(setup.keyLight, 0) * setup.keyLightIntensity,
    );
    const keyX = Math.cos(setup.keyLightAngle) * 0.8;
    const keyY = -Math.sin(setup.keyLightAngle) * 0.8;
    const keyLength = Math.hypot(keyX, keyY, 0.6);
    gl.uniform3f(
      lighting.uniforms.uKeyDirection,
      keyX / keyLength,
      keyY / keyLength,
      0.6 / keyLength,
    );
    gl.uniform1f(lighting.uniforms.uBackgroundLight, setup.backgroundLight);
    gl.uniform1f(lighting.uniforms.uDarkness, setup.darkness);
    gl.uniform1i(lighting.uniforms.uLightCount, active);
    gl.uniform4fv(lighting.uniforms.uLightPosRadius, this.lightPositions);
    gl.uniform4fv(lighting.uniforms.uLightColor, this.lightColors);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.drawBatch(this.fx, this.fxProgram, setup, null);
    gl.disable(gl.BLEND);

    gl.bindVertexArray(this.screenArray);
    this.runBloom(lit, bloomNear, bloomFar);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const outputWidth = Math.round(setup.viewWidth * setup.outputScale);
    const outputHeight = Math.round(setup.viewHeight * setup.outputScale);
    gl.viewport(0, this.canvas.height - outputHeight, outputWidth, outputHeight);
    const composite = this.compositeProgram;
    gl.useProgram(composite.program);
    this.bindTexture(0, lit.textures[0]);
    this.bindTexture(1, bloomNear[0].textures[0]);
    this.bindTexture(2, bloomFar[0].textures[0]);
    gl.uniform1i(composite.uniforms.uScene, 0);
    gl.uniform1i(composite.uniforms.uBloomNear, 1);
    gl.uniform1i(composite.uniforms.uBloomFar, 2);
    gl.uniform2f(composite.uniforms.uSourceSize, setup.viewWidth, setup.viewHeight);
    gl.uniform2f(composite.uniforms.uOutputSize, outputWidth, outputHeight);
    gl.uniform1f(composite.uniforms.uTime, setup.time);
    gl.uniform1f(composite.uniforms.uCrt, setup.crt);
    gl.uniform1f(composite.uniforms.uBloom, setup.bloom);
    gl.uniform1f(composite.uniforms.uDrain, setup.drain);
    gl.uniform1f(composite.uniforms.uFlash, setup.flash);
    gl.uniform3f(
      composite.uniforms.uFlashColor,
      channel(setup.flashColor, 16),
      channel(setup.flashColor, 8),
      channel(setup.flashColor, 0),
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  }

  private bindTexture(unit: number, texture: WebGLTexture): void {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
  }

  private prepareLights(setup: FrameSetup): number {
    const used = this.lights.slice(0, this.lightCount).sort((a, b) => b.weight - a.weight);
    const active = Math.min(used.length, MAX_LIGHTS);
    for (let index = 0; index < active; index += 1) {
      const light = used[index];
      this.lightPositions[index * 4] = light.x;
      this.lightPositions[index * 4 + 1] = light.y;
      this.lightPositions[index * 4 + 2] = light.height;
      this.lightPositions[index * 4 + 3] = light.radius;
      this.lightColors[index * 4] = light.red;
      this.lightColors[index * 4 + 1] = light.green;
      this.lightColors[index * 4 + 2] = light.blue;
      this.lightColors[index * 4 + 3] = 1;
    }
    for (let index = active; index < used.length; index += 1) {
      const light = used[index];
      const style = this.glowStyle;
      style.color = light.color;
      style.alpha = Math.min(1, light.intensity * 0.45);
      style.glow = 0.3;
      const size = light.radius * 1.3;
      this.fx.quad(
        this.textures.glow,
        null,
        0,
        0,
        64,
        64,
        light.x + setup.cameraX,
        light.y + setup.cameraY,
        size,
        size,
        size / 2,
        size / 2,
        style,
      );
    }
    return active;
  }

  private drawBackgroundOp(op: BackgroundOp, setup: FrameSetup, activeLights: number): void {
    const gl = this.gl;
    if (op.kind === 'layer') {
      const program = this.backgroundProgram;
      gl.useProgram(program.program);
      this.bindTexture(0, op.texture.texture);
      gl.uniform1i(program.uniforms.uLayer, 0);
      gl.uniform4f(program.uniforms.uRect, op.u, op.v, op.uSpan, op.vSpan);
      gl.uniform4f(
        program.uniforms.uTint,
        channel(op.tint, 16),
        channel(op.tint, 8),
        channel(op.tint, 0),
        op.alpha,
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return;
    }
    const program = this.fogProgram;
    gl.useProgram(program.program);
    this.bindTexture(0, this.textures.noise.texture);
    gl.uniform1i(program.uniforms.uNoise, 0);
    gl.uniform2f(program.uniforms.uViewSize, setup.viewWidth, setup.viewHeight);
    gl.uniform3f(
      program.uniforms.uFogColor,
      channel(op.color, 16),
      channel(op.color, 8),
      channel(op.color, 0),
    );
    gl.uniform1f(program.uniforms.uDensity, op.density);
    gl.uniform2f(program.uniforms.uScroll, op.scrollX, op.scrollY);
    gl.uniform2f(program.uniforms.uBand, op.bandStart, op.bandEnd);
    const fogLights = Math.min(activeLights, MAX_FOG_LIGHTS);
    gl.uniform1i(program.uniforms.uLightCount, fogLights);
    gl.uniform4fv(
      program.uniforms.uLightPosRadius,
      this.lightPositions.subarray(0, MAX_FOG_LIGHTS * 4),
    );
    gl.uniform4fv(program.uniforms.uLightColor, this.lightColors.subarray(0, MAX_FOG_LIGHTS * 4));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private drawBatch(
    batch: QuadBatch,
    program: ShaderProgram,
    setup: FrameSetup,
    fallbackSecondary: Texture | null,
  ): void {
    if (batch.isEmpty) {
      return;
    }
    const gl = this.gl;
    gl.useProgram(program.program);
    gl.uniform2f(program.uniforms.uViewSize, setup.viewWidth, setup.viewHeight);
    gl.uniform2f(program.uniforms.uCamera, setup.cameraX, setup.cameraY);
    gl.uniform1i(program.uniforms.uAlbedo, 0);
    gl.uniform1i(program.uniforms.uNormal, 1);
    gl.bindVertexArray(batch.vertexArray);
    for (const command of batch.commands) {
      this.bindTexture(0, command.primary);
      const secondary = command.secondary ?? (fallbackSecondary ? fallbackSecondary.texture : null);
      if (secondary) {
        this.bindTexture(1, secondary);
      }
      gl.drawElements(gl.TRIANGLES, command.indexCount, gl.UNSIGNED_SHORT, command.firstIndex * 2);
    }
    gl.bindVertexArray(null);
  }

  private blur(source: WebGLTexture, target: RenderTarget, stepX: number, stepY: number): void {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    gl.viewport(0, 0, target.width, target.height);
    gl.useProgram(this.blurProgram.program);
    this.bindTexture(0, source);
    gl.uniform1i(this.blurProgram.uniforms.uSource, 0);
    gl.uniform2f(this.blurProgram.uniforms.uStep, stepX, stepY);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private runBloom(
    lit: RenderTarget,
    near: [RenderTarget, RenderTarget],
    far: [RenderTarget, RenderTarget],
  ): void {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, near[1].framebuffer);
    gl.viewport(0, 0, near[1].width, near[1].height);
    gl.useProgram(this.extractProgram.program);
    this.bindTexture(0, lit.textures[0]);
    gl.uniform1i(this.extractProgram.uniforms.uSource, 0);
    gl.uniform1f(
      this.extractProgram.uniforms.uThreshold,
      this.hdr ? BLOOM_THRESHOLD : BLOOM_THRESHOLD * 0.9,
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.blur(near[1].textures[0], near[0], 1 / near[0].width, 0);
    this.blur(near[0].textures[0], near[1], 0, 1 / near[0].height);
    this.blur(near[1].textures[0], far[0], 1 / far[0].width, 0);
    this.blur(far[0].textures[0], far[1], 0, 1 / far[0].height);
    this.blur(far[1].textures[0], far[0], 1.5 / far[0].width, 0);
    this.blur(near[1].textures[0], near[0], 0.5 / near[0].width, 0.5 / near[0].height);
  }

  private ensureTargets(width: number, height: number): void {
    if (this.gbuffer && this.gbuffer.width === width && this.gbuffer.height === height) {
      return;
    }
    const gl = this.gl;
    for (const target of [this.gbuffer, this.background, this.lit]) {
      if (target) {
        deleteTarget(gl, target);
      }
    }
    for (const pair of [this.bloomNear, this.bloomFar]) {
      if (pair) {
        deleteTarget(gl, pair[0]);
        deleteTarget(gl, pair[1]);
      }
    }
    const crisp: TargetFormat = {
      internalFormat: gl.RGBA8,
      format: gl.RGBA,
      type: gl.UNSIGNED_BYTE,
      smooth: false,
    };
    const soft: TargetFormat = this.hdr
      ? { internalFormat: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT, smooth: true }
      : { internalFormat: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE, smooth: true };
    this.gbuffer = createTarget(gl, width, height, [crisp, crisp]);
    this.background = createTarget(gl, width, height, [crisp]);
    this.lit = createTarget(gl, width, height, [soft]);
    const nearWidth = Math.max(8, Math.ceil(width / 2));
    const nearHeight = Math.max(8, Math.ceil(height / 2));
    const farWidth = Math.max(4, Math.ceil(width / 5));
    const farHeight = Math.max(4, Math.ceil(height / 5));
    this.bloomNear = [
      createTarget(gl, nearWidth, nearHeight, [soft]),
      createTarget(gl, nearWidth, nearHeight, [soft]),
    ];
    this.bloomFar = [
      createTarget(gl, farWidth, farHeight, [soft]),
      createTarget(gl, farWidth, farHeight, [soft]),
    ];
  }
}
