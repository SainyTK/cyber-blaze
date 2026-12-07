export function engages(
  wasEngaged: boolean,
  value: number,
  engage: number,
  release: number,
): boolean {
  if (wasEngaged) {
    return value > release;
  }
  return value >= engage;
}
