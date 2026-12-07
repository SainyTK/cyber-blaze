import type { JSX } from 'preact';
import type { GlyphName } from '../constants/glyphs';
import { GLYPH_ROWS } from '../constants/glyphs';
import { glyphPath, glyphViewBox } from '../utils/glyph-path';

interface PixelGlyphProps {
  name: GlyphName;
}

export function PixelGlyph({ name }: PixelGlyphProps): JSX.Element {
  const rows = GLYPH_ROWS[name];
  return (
    <svg
      class="touch-glyph"
      viewBox={glyphViewBox(rows)}
      shape-rendering="crispEdges"
      aria-hidden="true"
    >
      <path d={glyphPath(rows)} fill="currentColor" />
    </svg>
  );
}
