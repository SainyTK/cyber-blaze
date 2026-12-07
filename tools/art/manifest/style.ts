export const STYLE_PIXEL =
  'Crisp HD pixel art in the style of a late-era 32-bit handheld action game: chunky clearly visible square pixels, dark navy outlines, a limited palette, sharp anime-style mecha design, strong readable silhouette, no anti-aliasing blur, no gradients, no 3D render look.';

export const BACKDROP_MAGENTA =
  'Plain flat solid magenta (#FF00FF) background with nothing else on it: no grid lines, no borders, no frames, no text, no numbers, no labels, no ground shadow, no watermark.';

export const SHEET_RULES =
  'Every frame is drawn at exactly the same scale, sits fully inside its own grid cell with clear empty margin on all sides, and never overlaps a neighbouring frame. The character faces RIGHT in every frame. Feet rest on the same baseline within each row.';

export const PALETTE_WORLD =
  'Palette: cold steel blues, rust and dusty earth in the shadows, with hot accents of crimson, gold, plasma cyan and toxic green.';

export function gridLayout(cols: number, rows: number): string {
  return `Arranged in a strict grid of ${cols} columns and ${rows} rows, read left to right then top to bottom.`;
}
