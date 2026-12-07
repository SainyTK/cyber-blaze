import type { Texture } from './gl/texture';

const VERTEX_BYTES = 32;
const VERTICES_PER_QUAD = 4;
const INDICES_PER_QUAD = 6;

export interface DrawCommand {
  primary: WebGLTexture;
  secondary: WebGLTexture | null;
  firstIndex: number;
  indexCount: number;
}

export interface QuadStyle {
  color: number;
  alpha: number;
  flash: number;
  glow: number;
  flipX: boolean;
  additive: boolean;
  rotation: number;
}

export const DEFAULT_STYLE: QuadStyle = {
  color: 0xffffff,
  alpha: 1,
  flash: 0,
  glow: 0.5,
  flipX: false,
  additive: false,
  rotation: 0,
};

export class QuadBatch {
  readonly commands: DrawCommand[] = [];
  private readonly gl: WebGL2RenderingContext;
  private readonly capacity: number;
  private readonly floats: Float32Array;
  private readonly bytes: Uint8Array;
  private readonly vertexBuffer: WebGLBuffer;
  readonly vertexArray: WebGLVertexArrayObject;
  private quadCount = 0;

  constructor(gl: WebGL2RenderingContext, capacity: number) {
    this.gl = gl;
    this.capacity = capacity;
    const data = new ArrayBuffer(capacity * VERTICES_PER_QUAD * VERTEX_BYTES);
    this.floats = new Float32Array(data);
    this.bytes = new Uint8Array(data);
    const vertexBuffer = gl.createBuffer();
    const indexBuffer = gl.createBuffer();
    const vertexArray = gl.createVertexArray();
    if (!vertexBuffer || !indexBuffer || !vertexArray) {
      throw new Error('Could not create batch buffers');
    }
    this.vertexBuffer = vertexBuffer;
    this.vertexArray = vertexArray;
    const indices = new Uint16Array(capacity * INDICES_PER_QUAD);
    for (let quad = 0; quad < capacity; quad += 1) {
      const vertex = quad * VERTICES_PER_QUAD;
      const index = quad * INDICES_PER_QUAD;
      indices[index] = vertex;
      indices[index + 1] = vertex + 1;
      indices[index + 2] = vertex + 2;
      indices[index + 3] = vertex;
      indices[index + 4] = vertex + 2;
      indices[index + 5] = vertex + 3;
    }
    gl.bindVertexArray(vertexArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, VERTEX_BYTES, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, VERTEX_BYTES, 8);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, VERTEX_BYTES, 16);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, VERTEX_BYTES, 20);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 2, gl.FLOAT, false, VERTEX_BYTES, 24);
    gl.bindVertexArray(null);
  }

  get isEmpty(): boolean {
    return this.quadCount === 0;
  }

  reset(): void {
    this.quadCount = 0;
    this.commands.length = 0;
  }

  private writeVertex(
    vertex: number,
    x: number,
    y: number,
    u: number,
    v: number,
    style: QuadStyle,
    cos: number,
    sin: number,
  ): void {
    const float = vertex * (VERTEX_BYTES / 4);
    const byte = vertex * VERTEX_BYTES;
    this.floats[float] = x;
    this.floats[float + 1] = y;
    this.floats[float + 2] = u;
    this.floats[float + 3] = v;
    this.bytes[byte + 16] = (style.color >> 16) & 0xff;
    this.bytes[byte + 17] = (style.color >> 8) & 0xff;
    this.bytes[byte + 18] = style.color & 0xff;
    this.bytes[byte + 19] = Math.max(0, Math.min(255, Math.round(style.alpha * 255)));
    this.bytes[byte + 20] = Math.max(0, Math.min(255, Math.round(style.flash * 255)));
    this.bytes[byte + 21] = Math.max(0, Math.min(255, Math.round(style.glow * 255)));
    this.bytes[byte + 22] = style.flipX ? 0 : 255;
    this.bytes[byte + 23] = style.additive ? 0 : 255;
    this.floats[float + 6] = cos;
    this.floats[float + 7] = sin;
  }

  private claim(primary: Texture, secondary: Texture | null): number {
    if (this.quadCount >= this.capacity) {
      return -1;
    }
    const last = this.commands[this.commands.length - 1];
    const secondaryTexture = secondary ? secondary.texture : null;
    if (last && last.primary === primary.texture && last.secondary === secondaryTexture) {
      last.indexCount += INDICES_PER_QUAD;
    } else {
      this.commands.push({
        primary: primary.texture,
        secondary: secondaryTexture,
        firstIndex: this.quadCount * INDICES_PER_QUAD,
        indexCount: INDICES_PER_QUAD,
      });
    }
    const quad = this.quadCount;
    this.quadCount += 1;
    return quad * VERTICES_PER_QUAD;
  }

  quad(
    primary: Texture,
    secondary: Texture | null,
    sourceX: number,
    sourceY: number,
    sourceWidth: number,
    sourceHeight: number,
    x: number,
    y: number,
    width: number,
    height: number,
    pivotX: number,
    pivotY: number,
    style: QuadStyle,
  ): void {
    const vertex = this.claim(primary, secondary);
    if (vertex < 0) {
      return;
    }
    let u0 = sourceX / primary.width;
    let u1 = (sourceX + sourceWidth) / primary.width;
    const v0 = sourceY / primary.height;
    const v1 = (sourceY + sourceHeight) / primary.height;
    if (style.flipX) {
      const swap = u0;
      u0 = u1;
      u1 = swap;
    }
    const cos = Math.cos(style.rotation);
    const sin = Math.sin(style.rotation);
    const left = -pivotX;
    const top = -pivotY;
    const right = width - pivotX;
    const bottom = height - pivotY;
    this.writeVertex(
      vertex,
      x + left * cos - top * sin,
      y + left * sin + top * cos,
      u0,
      v0,
      style,
      cos,
      sin,
    );
    this.writeVertex(
      vertex + 1,
      x + right * cos - top * sin,
      y + right * sin + top * cos,
      u1,
      v0,
      style,
      cos,
      sin,
    );
    this.writeVertex(
      vertex + 2,
      x + right * cos - bottom * sin,
      y + right * sin + bottom * cos,
      u1,
      v1,
      style,
      cos,
      sin,
    );
    this.writeVertex(
      vertex + 3,
      x + left * cos - bottom * sin,
      y + left * sin + bottom * cos,
      u0,
      v1,
      style,
      cos,
      sin,
    );
  }

  corners(
    primary: Texture,
    points: readonly number[],
    uvs: readonly number[],
    style: QuadStyle,
  ): void {
    const vertex = this.claim(primary, null);
    if (vertex < 0) {
      return;
    }
    for (let corner = 0; corner < 4; corner += 1) {
      this.writeVertex(
        vertex + corner,
        points[corner * 2],
        points[corner * 2 + 1],
        uvs[corner * 2],
        uvs[corner * 2 + 1],
        style,
        1,
        0,
      );
    }
  }

  upload(): void {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
    gl.bufferSubData(
      gl.ARRAY_BUFFER,
      0,
      this.bytes,
      0,
      this.quadCount * VERTICES_PER_QUAD * VERTEX_BYTES,
    );
  }
}
