import type { Rgb } from '../types';

const LINEAR_FROM_SRGB = buildLinearTable();

function buildLinearTable(): Float32Array {
  const table = new Float32Array(256);
  for (let value = 0; value < 256; value++) {
    const unit = value / 255;
    table[value] = unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
  }
  return table;
}

function toSrgbByte(linear: number): number {
  const clamped = Math.min(1, Math.max(0, linear));
  const unit = clamped <= 0.0031308 ? clamped * 12.92 : 1.055 * clamped ** (1 / 2.4) - 0.055;
  return Math.round(unit * 255);
}

export function writeOklab(
  target: Float32Array,
  offset: number,
  red: number,
  green: number,
  blue: number,
): void {
  const linearRed = LINEAR_FROM_SRGB[red];
  const linearGreen = LINEAR_FROM_SRGB[green];
  const linearBlue = LINEAR_FROM_SRGB[blue];
  const long = Math.cbrt(
    0.4122214708 * linearRed + 0.5363325363 * linearGreen + 0.0514459929 * linearBlue,
  );
  const medium = Math.cbrt(
    0.2119034982 * linearRed + 0.6806995451 * linearGreen + 0.1073969566 * linearBlue,
  );
  const short = Math.cbrt(
    0.0883024619 * linearRed + 0.2817188376 * linearGreen + 0.6299787005 * linearBlue,
  );
  target[offset] = 0.2104542553 * long + 0.793617785 * medium - 0.0040720468 * short;
  target[offset + 1] = 1.9779984951 * long - 2.428592205 * medium + 0.4505937099 * short;
  target[offset + 2] = 0.0259040371 * long + 0.7827717662 * medium - 0.808675766 * short;
}

export function oklabToRgb(lightness: number, greenRed: number, blueYellow: number): Rgb {
  const long = (lightness + 0.3963377774 * greenRed + 0.2158037573 * blueYellow) ** 3;
  const medium = (lightness - 0.1055613458 * greenRed - 0.0638541728 * blueYellow) ** 3;
  const short = (lightness - 0.0894841775 * greenRed - 1.291485548 * blueYellow) ** 3;
  return [
    toSrgbByte(4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short),
    toSrgbByte(-1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short),
    toSrgbByte(-0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short),
  ];
}

export function rgbToOklab(color: Rgb): Rgb {
  const lab = new Float32Array(3);
  writeOklab(lab, 0, color[0], color[1], color[2]);
  return [lab[0], lab[1], lab[2]];
}
