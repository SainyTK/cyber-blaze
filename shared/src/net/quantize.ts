import type { ByteReader } from './byte-reader';
import type { ByteWriter } from './byte-writer';

const POSITION_STEPS_PER_PIXEL = 8;
const POSITION_ORIGIN_PIXELS = 2000;
const VELOCITY_STEPS_PER_PIXEL = 64;
const ANGLE_HALF_TURN_STEPS = 0x8000;
const ANGLE_STEP_MASK = 0xffff;
const ANGLE_STEPS_PER_RADIAN = ANGLE_HALF_TURN_STEPS / Math.PI;
const RADIANS_PER_ANGLE_STEP = Math.PI / ANGLE_HALF_TURN_STEPS;
const FRACTION_STEPS = 255;
const LENGTH_STEPS_PER_PIXEL = 8;
const HEALTH_STEPS_PER_POINT = 16;

export function positionToSteps(pixels: number): number {
  return Math.round((pixels - POSITION_ORIGIN_PIXELS) * POSITION_STEPS_PER_PIXEL);
}

export const ZERO_POSITION_STEPS = positionToSteps(0);

export function writePosition(writer: ByteWriter, pixels: number): void {
  writer.clampedI16(positionToSteps(pixels));
}

export function readPosition(reader: ByteReader): number {
  return reader.i16() / POSITION_STEPS_PER_PIXEL + POSITION_ORIGIN_PIXELS;
}

export function velocityToSteps(pixelsPerTick: number): number {
  return Math.round(pixelsPerTick * VELOCITY_STEPS_PER_PIXEL);
}

export function readVelocity(reader: ByteReader): number {
  return reader.i16() / VELOCITY_STEPS_PER_PIXEL;
}

export function angleToSteps(radians: number): number {
  return Math.round(radians * ANGLE_STEPS_PER_RADIAN) & ANGLE_STEP_MASK;
}

export function readAngle(reader: ByteReader): number {
  const steps = reader.u16();
  const signedSteps = steps > ANGLE_HALF_TURN_STEPS ? steps - ANGLE_HALF_TURN_STEPS * 2 : steps;
  return signedSteps * RADIANS_PER_ANGLE_STEP;
}

export function writeFraction(writer: ByteWriter, fraction: number): void {
  const steps = Math.min(FRACTION_STEPS, Math.max(1, Math.round(fraction * FRACTION_STEPS)));
  writer.u8(fraction > 0 ? steps : 0);
}

export function readFraction(reader: ByteReader): number {
  return reader.u8() / FRACTION_STEPS;
}

export function lengthToSteps(pixels: number): number {
  return Math.max(0, Math.round(pixels * LENGTH_STEPS_PER_PIXEL));
}

export function writeLength(writer: ByteWriter, pixels: number): void {
  writer.varuint(lengthToSteps(pixels));
}

export function readLength(reader: ByteReader): number {
  return reader.varuint() / LENGTH_STEPS_PER_PIXEL;
}

export function writeHealth(writer: ByteWriter, points: number): void {
  writer.varuint(points * HEALTH_STEPS_PER_POINT);
}

export function readHealth(reader: ByteReader): number {
  return reader.varuint() / HEALTH_STEPS_PER_POINT;
}
