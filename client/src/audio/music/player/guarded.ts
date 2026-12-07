export function guarded(action: () => void): void {
  try {
    action();
  } catch {
    return;
  }
}
