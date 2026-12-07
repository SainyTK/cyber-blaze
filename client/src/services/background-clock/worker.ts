const PULSE_MS = 1000 / 60;

setInterval(() => postMessage(0), PULSE_MS);
