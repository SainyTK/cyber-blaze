export function readGamepads(): (Gamepad | null)[] {
  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
    return [];
  }
  return navigator.getGamepads();
}

export function rumbleGamepad(slot: number, strength: number, milliseconds: number): void {
  const actuator = readGamepads()[slot]?.vibrationActuator;
  if (!actuator || typeof actuator.playEffect !== 'function') {
    return;
  }
  const magnitude = Math.min(1, Math.max(0, strength));
  actuator
    .playEffect('dual-rumble', {
      duration: Math.max(0, milliseconds),
      strongMagnitude: magnitude,
      weakMagnitude: magnitude,
    })
    .catch(() => undefined);
}
