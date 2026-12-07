import type { Echo } from './types';

const MAX_DELAY_SECONDS = 1;

export function connectEcho(
  context: BaseAudioContext,
  echo: Echo,
  input: AudioNode,
  output: AudioNode,
): AudioNode[] {
  const send = context.createGain();
  send.gain.value = echo.send;
  input.connect(send);
  const nodes: AudioNode[] = [send];
  for (const seconds of echo.seconds) {
    const delay = context.createDelay(MAX_DELAY_SECONDS);
    delay.delayTime.value = seconds;
    const damping = context.createBiquadFilter();
    damping.type = 'lowpass';
    damping.frequency.value = echo.cutoff;
    const feedback = context.createGain();
    feedback.gain.value = echo.feedback;
    send.connect(delay);
    delay.connect(damping);
    damping.connect(feedback);
    feedback.connect(delay);
    damping.connect(output);
    nodes.push(delay, damping, feedback);
  }
  return nodes;
}
