const MAKEUP_COMPENSATION = 0.556;
const WARM_UP_SECONDS = 0.3;
const WARM_UP_FADE_SECONDS = 0.03;

function createGlueCompressor(context: BaseAudioContext): DynamicsCompressorNode {
  const compressor = context.createDynamicsCompressor();
  compressor.threshold.value = -12;
  compressor.knee.value = 6;
  compressor.ratio.value = 8;
  compressor.attack.value = 0.005;
  compressor.release.value = 0.1;
  return compressor;
}

function switchAfterWarmUp(context: BaseAudioContext, param: AudioParam, from: number, to: number) {
  const warmTime = context.currentTime + WARM_UP_SECONDS;
  param.setValueAtTime(from, context.currentTime);
  param.setValueAtTime(from, warmTime);
  param.linearRampToValueAtTime(to, warmTime + WARM_UP_FADE_SECONDS);
}

export function createGlueStage(
  context: BaseAudioContext,
  input: AudioNode,
  output: AudioNode,
): void {
  const compressor = createGlueCompressor(context);
  const compressed = context.createGain();
  const warmUpBypass = context.createGain();
  switchAfterWarmUp(context, compressed.gain, 0, MAKEUP_COMPENSATION);
  switchAfterWarmUp(context, warmUpBypass.gain, 1, 0);
  input.connect(compressor);
  compressor.connect(compressed);
  compressed.connect(output);
  input.connect(warmUpBypass);
  warmUpBypass.connect(output);
}
