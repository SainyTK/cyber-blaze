const CURVE_SIZE = 4097;
const KNEE = 0.7;
const CEILING = 0.94;

export const CEILING_INPUT_RANGE = 4;

function softClip(input: number): number {
  const magnitude = Math.abs(input);
  if (magnitude <= KNEE) {
    return input;
  }
  const headroom = CEILING - KNEE;
  const shaped = KNEE + headroom * Math.tanh((magnitude - KNEE) / headroom);
  return Math.sign(input) * shaped;
}

export function createCeilingCurve(): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(CURVE_SIZE);
  for (let index = 0; index < CURVE_SIZE; index += 1) {
    const input = ((index / (CURVE_SIZE - 1)) * 2 - 1) * CEILING_INPUT_RANGE;
    curve[index] = softClip(input);
  }
  return curve;
}
