import { ECHO_DAMPING_HZ, ECHO_FEEDBACK } from '../constants';

export interface Echo {
  readonly input: AudioNode;
  dispose(): void;
}

export function createEcho(
  context: BaseAudioContext,
  destination: AudioNode,
  delaySeconds: number,
): Echo {
  const input = context.createGain();
  const delay = context.createDelay(Math.max(1, delaySeconds * 2));
  const damping = context.createBiquadFilter();
  const feedback = context.createGain();

  delay.delayTime.value = delaySeconds;
  damping.type = 'lowpass';
  damping.frequency.value = ECHO_DAMPING_HZ;
  feedback.gain.value = ECHO_FEEDBACK;

  input.connect(delay);
  delay.connect(damping);
  damping.connect(destination);
  damping.connect(feedback);
  feedback.connect(delay);

  return {
    input,
    dispose() {
      for (const node of [input, delay, damping, feedback]) {
        node.disconnect();
      }
    },
  };
}
