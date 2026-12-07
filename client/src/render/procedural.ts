import { createPixelTexture, type Texture } from './gl/texture';

export interface ProceduralTextures {
  white: Texture;
  flatNormal: Texture;
  glow: Texture;
  ring: Texture;
  streak: Texture;
  noise: Texture;
  disc: Texture;
  beam: Texture;
}

function radial(size: number, shade: (distance: number) => number): Uint8Array {
  const pixels = new Uint8Array(size * size * 4);
  const half = size / 2;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const distance = Math.hypot(x + 0.5 - half, y + 0.5 - half) / half;
      const value = Math.max(0, Math.min(1, shade(distance)));
      const offset = (y * size + x) * 4;
      pixels[offset] = 255;
      pixels[offset + 1] = 255;
      pixels[offset + 2] = 255;
      pixels[offset + 3] = Math.round(value * 255);
    }
  }
  return pixels;
}

function valueNoise(size: number): Uint8Array {
  const grid = 16;
  const cells = size / grid;
  const lattice = new Float32Array(cells * cells);
  let seed = 1234567;
  for (let index = 0; index < lattice.length; index += 1) {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    lattice[index] = (seed >>> 8) / 16777216;
  }
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const gx = x / grid;
      const gy = y / grid;
      const x0 = Math.floor(gx) % cells;
      const y0 = Math.floor(gy) % cells;
      const x1 = (x0 + 1) % cells;
      const y1 = (y0 + 1) % cells;
      const fx = gx - Math.floor(gx);
      const fy = gy - Math.floor(gy);
      const sx = fx * fx * (3 - 2 * fx);
      const sy = fy * fy * (3 - 2 * fy);
      const top = lattice[y0 * cells + x0] * (1 - sx) + lattice[y0 * cells + x1] * sx;
      const bottom = lattice[y1 * cells + x0] * (1 - sx) + lattice[y1 * cells + x1] * sx;
      const value = Math.round((top * (1 - sy) + bottom * sy) * 255);
      const offset = (y * size + x) * 4;
      pixels[offset] = value;
      pixels[offset + 1] = value;
      pixels[offset + 2] = value;
      pixels[offset + 3] = 255;
    }
  }
  return pixels;
}

function streak(width: number, height: number): Uint8Array {
  const pixels = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const along = x / (width - 1);
      const across = 1 - Math.abs((y + 0.5) / height - 0.5) * 2;
      const value = Math.max(0, across) ** 1.5 * along;
      const offset = (y * width + x) * 4;
      pixels[offset] = 255;
      pixels[offset + 1] = 255;
      pixels[offset + 2] = 255;
      pixels[offset + 3] = Math.round(value * 255);
    }
  }
  return pixels;
}

function beam(width: number, height: number): Uint8Array {
  const pixels = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    const across = 1 - Math.abs((y + 0.5) / height - 0.5) * 2;
    const value = Math.max(0, across) ** 0.8;
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4;
      pixels[offset] = 255;
      pixels[offset + 1] = 255;
      pixels[offset + 2] = 255;
      pixels[offset + 3] = Math.round(value * 255);
    }
  }
  return pixels;
}

export function createProceduralTextures(gl: WebGL2RenderingContext): ProceduralTextures {
  return {
    white: createPixelTexture(gl, 1, 1, new Uint8Array([255, 255, 255, 255])),
    flatNormal: createPixelTexture(gl, 1, 1, new Uint8Array([128, 128, 0, 255])),
    glow: createPixelTexture(
      gl,
      64,
      64,
      radial(64, (distance) => (1 - distance) ** 2),
      { smooth: true },
    ),
    ring: createPixelTexture(
      gl,
      64,
      64,
      radial(64, (distance) => 1 - Math.abs(distance - 0.86) / 0.12),
      { smooth: true },
    ),
    disc: createPixelTexture(
      gl,
      32,
      32,
      radial(32, (distance) => (distance < 0.94 ? 1 : 0)),
    ),
    streak: createPixelTexture(gl, 32, 8, streak(32, 8), { smooth: true }),
    beam: createPixelTexture(gl, 4, 8, beam(4, 8), { smooth: true }),
    noise: createPixelTexture(gl, 256, 256, valueNoise(256), {
      smooth: true,
      wrapX: 'repeat',
      wrapY: 'repeat',
    }),
  };
}
