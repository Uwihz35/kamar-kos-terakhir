// Synthesised sound only: rain on a zinc roof, keypad beeps, dial ticks,
// padlock clunks and dawn birds. No audio files, everything is WebAudio.

let ctx = null;
let rainNodes = null;

export function ensureAudio(state) {
  if (ctx || state.muted) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {
    ctx = null;
  }
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain || 0.08, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, filterFreq, gain) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t);
}

export function startRain(state) {
  if (!ensureAudio(state) || rainNodes) return;
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.72 + white * 0.28; // brownish patter
    data[i] = last * 0.9;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1400;
  filter.Q.value = 0.45;
  const g = ctx.createGain();
  g.gain.value = 0.055;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start();
  rainNodes = { src, g };
}

export function setRainLevel(level) {
  if (rainNodes && ctx) rainNodes.g.gain.setTargetAtTime(level, ctx.currentTime, 0.6);
}

export const sfx = {
  click:    () => tone(660, 0.06, 'triangle', 0.05),
  pickup:   () => { tone(880, 0.09, 'triangle', 0.07); setTimeout(() => tone(1318, 0.12, 'triangle', 0.06), 70); },
  keypad:   (n) => tone(520 + n * 60, 0.09, 'square', 0.035),
  dialTick: () => { tone(1900, 0.03, 'square', 0.03); noiseBurst(0.03, 4000, 0.03); },
  denied:   () => { tone(196, 0.22, 'sawtooth', 0.06, 147); },
  unlock:   () => { noiseBurst(0.09, 900, 0.14); tone(392, 0.16, 'triangle', 0.08); setTimeout(() => tone(784, 0.24, 'triangle', 0.08), 110); },
  clunk:    () => { noiseBurst(0.14, 500, 0.18); tone(98, 0.2, 'sine', 0.12, 65); },
  creak:    () => tone(140, 0.5, 'sawtooth', 0.025, 220),
  thunder:  () => noiseBurst(1.6, 220, 0.16),
  knock:    () => { noiseBurst(0.08, 700, 0.2); setTimeout(() => noiseBurst(0.08, 700, 0.2), 260); setTimeout(() => noiseBurst(0.08, 700, 0.22), 520); },
  dawn:     () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'triangle', 0.07), i * 160)),
};
