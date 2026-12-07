import { EMISSIVE_CONTACT, TRANSPARENT_INDEX } from '../constants';
import type { EmissiveSettings, IndexedImage, Palette, Rgb } from '../types';
import { AROUND_STEPS } from './neighbours';

interface Tone {
  brightness: number;
  saturation: number;
  hue: number;
}

function smoothstep(low: number, high: number, value: number): number {
  if (high <= low) {
    return value >= high ? 1 : 0;
  }
  const unit = Math.min(1, Math.max(0, (value - low) / (high - low)));
  return unit * unit * (3 - 2 * unit);
}

function toneOf(red: number, green: number, blue: number): Tone {
  const peak = Math.max(red, green, blue);
  const range = peak - Math.min(red, green, blue);
  if (range === 0) {
    return { brightness: peak / 255, saturation: 0, hue: 0 };
  }
  let sextant = (red - green) / range + 4;
  if (peak === red) {
    sextant = ((green - blue) / range + 6) % 6;
  } else if (peak === green) {
    sextant = (blue - red) / range + 2;
  }
  return { brightness: peak / 255, saturation: range / peak, hue: sextant * 60 };
}

function hueAllowed(hue: number, ranges: [number, number][]): boolean {
  if (ranges.length === 0) {
    return true;
  }
  return ranges.some(([from, to]) =>
    from <= to ? hue >= from && hue <= to : hue >= from || hue <= to,
  );
}

function vividness(tone: Tone, settings: EmissiveSettings, from: number, to: number): number {
  if (!hueAllowed(tone.hue, settings.hues)) {
    return 0;
  }
  const bright = smoothstep(settings.minBrightness, settings.fullBrightness, tone.brightness);
  return bright * smoothstep(from, to, tone.saturation);
}

export function isIntense(color: Rgb, settings: EmissiveSettings): boolean {
  const tone = toneOf(color[0], color[1], color[2]);
  return (
    vividness(tone, settings, settings.intenseMinSaturation, settings.intenseFullSaturation) >=
    EMISSIVE_CONTACT
  );
}

function isNearWhite(tone: Tone, settings: EmissiveSettings): boolean {
  return tone.brightness >= settings.whiteBrightness && tone.saturation <= settings.whiteSaturation;
}

function paletteTone(palette: Palette, color: number): Tone {
  return toneOf(palette.rgb[color * 3], palette.rgb[color * 3 + 1], palette.rgb[color * 3 + 2]);
}

function hueGap(first: number, second: number): number {
  const gap = Math.abs(first - second) % 360;
  return gap > 180 ? 360 - gap : gap;
}

export function paletteGlow(
  palette: Palette,
  usage: Float32Array,
  settings: EmissiveSettings,
): Float32Array {
  const tones = Array.from({ length: palette.size }, (_, color) => paletteTone(palette, color));
  const accent = tones.map((tone) =>
    vividness(tone, settings, settings.minSaturation, settings.fullSaturation),
  );
  const glow = new Float32Array(palette.size);
  tones.forEach((tone, color) => {
    let familyShare = 0;
    tones.forEach((other, index) => {
      if (accent[index] > 0 && hueGap(tone.hue, other.hue) <= settings.hueSpan) {
        familyShare += usage[index];
      }
    });
    const rarity = 1 - smoothstep(settings.maxShare, settings.maxShare * 2, familyShare);
    const intense = vividness(
      tone,
      settings,
      settings.intenseMinSaturation,
      settings.intenseFullSaturation,
    );
    glow[color] = Math.min(1, Math.max(intense, accent[color] * rarity) * settings.strength);
  });
  return glow;
}

export function emissiveMask(
  image: IndexedImage,
  palette: Palette,
  glow: Float32Array,
  settings: EmissiveSettings,
): Float32Array {
  const white = new Uint8Array(palette.size);
  for (let color = 0; color < palette.size; color++) {
    white[color] = isNearWhite(paletteTone(palette, color), settings) ? 1 : 0;
  }
  const { width, height, indices } = image;
  const mask = new Float32Array(width * height);
  for (let index = 0; index < indices.length; index++) {
    if (indices[index] !== TRANSPARENT_INDEX) {
      mask[index] = glow[indices[index]];
    }
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      if (indices[index] === TRANSPARENT_INDEX || white[indices[index]] === 0) {
        continue;
      }
      let touching = 0;
      for (const [stepX, stepY] of AROUND_STEPS) {
        const nearX = x + stepX;
        const nearY = y + stepY;
        if (nearX < 0 || nearY < 0 || nearX >= width || nearY >= height) {
          continue;
        }
        const near = indices[nearY * width + nearX];
        if (near !== TRANSPARENT_INDEX) {
          touching = Math.max(touching, glow[near]);
        }
      }
      if (touching >= EMISSIVE_CONTACT) {
        mask[index] = Math.max(mask[index], touching);
      }
    }
  }
  return mask;
}
