import type { SoundBank, ToneWave } from './types';

export function applyWave(oscillator: OscillatorNode, wave: ToneWave, bank: SoundBank): void {
  if (wave === 'pulse' || wave === 'reed' || wave === 'glass') {
    oscillator.setPeriodicWave(bank.waves[wave]);
    return;
  }
  oscillator.type = wave;
}
