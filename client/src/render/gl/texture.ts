export interface Texture {
  texture: WebGLTexture;
  width: number;
  height: number;
}

export type TextureSource = HTMLImageElement | HTMLCanvasElement | ImageBitmap | ImageData;

export interface TextureOptions {
  smooth?: boolean;
  wrapX?: 'clamp' | 'repeat' | 'mirror';
  wrapY?: 'clamp' | 'repeat' | 'mirror';
}

function wrapMode(gl: WebGL2RenderingContext, mode: TextureOptions['wrapX']): number {
  if (mode === 'repeat') {
    return gl.REPEAT;
  }
  if (mode === 'mirror') {
    return gl.MIRRORED_REPEAT;
  }
  return gl.CLAMP_TO_EDGE;
}

function configure(gl: WebGL2RenderingContext, options: TextureOptions): void {
  const filter = options.smooth ? gl.LINEAR : gl.NEAREST;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapMode(gl, options.wrapX));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrapMode(gl, options.wrapY));
}

export function createTexture(
  gl: WebGL2RenderingContext,
  source: TextureSource,
  options: TextureOptions = {},
): Texture {
  const texture = gl.createTexture();
  if (!texture) {
    throw new Error('Could not create texture');
  }
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  configure(gl, options);
  return { texture, width: source.width, height: source.height };
}

export function createPixelTexture(
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  pixels: Uint8Array,
  options: TextureOptions = {},
): Texture {
  const texture = gl.createTexture();
  if (!texture) {
    throw new Error('Could not create texture');
  }
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  configure(gl, options);
  return { texture, width, height };
}

export function deleteTexture(gl: WebGL2RenderingContext, texture: Texture): void {
  gl.deleteTexture(texture.texture);
}
