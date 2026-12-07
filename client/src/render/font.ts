import { createTexture, type Texture } from './gl/texture';

const GLYPHS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+-.,:!?/%*()<>'#";
const FONT_PIXELS = 8;
const OVERSAMPLE = 4;
const CELL_WIDTH = 9;
const CELL_HEIGHT = 10;
const COLUMNS = 16;

export interface BitmapFont {
  texture: Texture;
  cellWidth: number;
  cellHeight: number;
  columns: number;
  advance: Map<string, number>;
  index: Map<string, number>;
}

export async function createBitmapFont(
  gl: WebGL2RenderingContext,
  family: string,
): Promise<BitmapFont> {
  await document.fonts.load(`${FONT_PIXELS * OVERSAMPLE}px "${family}"`, GLYPHS);
  const rows = Math.ceil(GLYPHS.length / COLUMNS);
  const large = document.createElement('canvas');
  large.width = COLUMNS * CELL_WIDTH * OVERSAMPLE;
  large.height = rows * CELL_HEIGHT * OVERSAMPLE;
  const context = large.getContext('2d', { willReadFrequently: true });
  if (!context) {
    throw new Error('Could not create font canvas');
  }
  context.font = `${FONT_PIXELS * OVERSAMPLE}px "${family}", monospace`;
  context.textBaseline = 'alphabetic';
  context.fillStyle = '#ffffff';
  const advance = new Map<string, number>();
  const index = new Map<string, number>();
  for (let position = 0; position < GLYPHS.length; position += 1) {
    const glyph = GLYPHS[position];
    const column = position % COLUMNS;
    const row = Math.floor(position / COLUMNS);
    context.fillText(
      glyph,
      column * CELL_WIDTH * OVERSAMPLE,
      (row * CELL_HEIGHT + FONT_PIXELS) * OVERSAMPLE,
    );
    const measured = Math.round(context.measureText(glyph).width / OVERSAMPLE);
    advance.set(glyph, Math.max(2, Math.min(CELL_WIDTH, measured)));
    index.set(glyph, position);
  }
  const source = context.getImageData(0, 0, large.width, large.height);
  const width = COLUMNS * CELL_WIDTH;
  const height = rows * CELL_HEIGHT;
  const output = new ImageData(width, height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const sampleX = x * OVERSAMPLE + OVERSAMPLE / 2;
      const sampleY = y * OVERSAMPLE + OVERSAMPLE / 2;
      const alpha = source.data[(sampleY * large.width + sampleX) * 4 + 3];
      const offset = (y * width + x) * 4;
      output.data[offset] = 255;
      output.data[offset + 1] = 255;
      output.data[offset + 2] = 255;
      output.data[offset + 3] = alpha > 110 ? 255 : 0;
    }
  }
  return {
    texture: createTexture(gl, output),
    cellWidth: CELL_WIDTH,
    cellHeight: CELL_HEIGHT,
    columns: COLUMNS,
    advance,
    index,
  };
}

export function measureText(font: BitmapFont, text: string): number {
  let width = 0;
  for (const glyph of text) {
    width += font.advance.get(glyph) ?? font.advance.get(' ') ?? 4;
  }
  return width;
}
