export interface TouchStickPosition {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
}

export interface TouchZone {
  width: number;
  height: number;
}

function clamp(value: number, low: number, high: number): number {
  if (high < low) {
    return (low + high) / 2;
  }
  return Math.min(high, Math.max(low, value));
}

export function dragStick(
  baseX: number,
  baseY: number,
  pointX: number,
  pointY: number,
  radius: number,
  zone: TouchZone,
): TouchStickPosition {
  let offsetX = pointX - baseX;
  let offsetY = pointY - baseY;
  const distance = Math.hypot(offsetX, offsetY);
  if (distance > radius) {
    const overshoot = (distance - radius) / distance;
    baseX = clamp(baseX + offsetX * overshoot, 0, zone.width);
    baseY = clamp(baseY + offsetY * overshoot, 0, zone.height);
    offsetX = pointX - baseX;
    offsetY = pointY - baseY;
  }
  const reach = Math.max(radius, Math.hypot(offsetX, offsetY));
  return { baseX, baseY, x: offsetX / reach, y: offsetY / reach };
}

export function placeStick(
  pointX: number,
  pointY: number,
  radius: number,
  zone: TouchZone,
): TouchStickPosition {
  const baseX = clamp(pointX, radius, zone.width - radius);
  const baseY = clamp(pointY, radius, zone.height - radius);
  return dragStick(baseX, baseY, pointX, pointY, radius, zone);
}
