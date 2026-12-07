const HARMONIC_COUNT = 48;

export function createPulseWave(context: BaseAudioContext, duty: number): PeriodicWave {
  const real = new Float32Array(HARMONIC_COUNT + 1);
  const imag = new Float32Array(HARMONIC_COUNT + 1);
  for (let harmonic = 1; harmonic <= HARMONIC_COUNT; harmonic += 1) {
    const angle = 2 * Math.PI * harmonic * duty;
    real[harmonic] = (2 * Math.sin(angle)) / (Math.PI * harmonic);
    imag[harmonic] = (2 * (1 - Math.cos(angle))) / (Math.PI * harmonic);
  }
  return context.createPeriodicWave(real, imag);
}
