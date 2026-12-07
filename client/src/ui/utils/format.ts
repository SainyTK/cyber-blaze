export function formatClock(totalSeconds: number): string {
  const whole = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(whole / 60);
  const seconds = whole % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function formatCountdown(seconds: number): string {
  return Math.max(0, Math.ceil(seconds)).toString().padStart(2, '0');
}

export function formatPercent(fraction: number): string {
  return `${Math.round(clampFraction(fraction) * 100)}%`;
}

export function clampFraction(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(1, Math.max(0, value));
}
