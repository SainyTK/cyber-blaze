export interface RenderTarget {
  framebuffer: WebGLFramebuffer;
  textures: WebGLTexture[];
  width: number;
  height: number;
}

export interface TargetFormat {
  internalFormat: number;
  format: number;
  type: number;
  smooth: boolean;
}

function allocate(
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  format: TargetFormat,
): WebGLTexture {
  const texture = gl.createTexture();
  if (!texture) {
    throw new Error('Could not create target texture');
  }
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    format.internalFormat,
    width,
    height,
    0,
    format.format,
    format.type,
    null,
  );
  const filter = format.smooth ? gl.LINEAR : gl.NEAREST;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

export function createTarget(
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  formats: TargetFormat[],
): RenderTarget {
  const framebuffer = gl.createFramebuffer();
  if (!framebuffer) {
    throw new Error('Could not create framebuffer');
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  const textures = formats.map((format, index) => {
    const texture = allocate(gl, width, height, format);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0 + index,
      gl.TEXTURE_2D,
      texture,
      0,
    );
    return texture;
  });
  gl.drawBuffers(formats.map((_, index) => gl.COLOR_ATTACHMENT0 + index));
  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    throw new Error(`Framebuffer incomplete: ${status}`);
  }
  return { framebuffer, textures, width, height };
}

export function deleteTarget(gl: WebGL2RenderingContext, target: RenderTarget): void {
  for (const texture of target.textures) {
    gl.deleteTexture(texture);
  }
  gl.deleteFramebuffer(target.framebuffer);
}
