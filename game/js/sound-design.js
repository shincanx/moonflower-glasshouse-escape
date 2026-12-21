// sound-design.js — every sound is synthesized with WebAudio at play time:
// no audio files, no network. Each lock has its own voice.

let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, { type = 'sine', dur = 0.18, gain = 0.16, slideTo = null, delay = 0 } = {}) {
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.5, gain = 0.12, delay = 0, lowpass = 1200 } = {}) {
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

const SOUNDS = {
  click() { tone(660, { type: 'triangle', dur: 0.07, gain: 0.1 }); },
  pickup() { tone(523, { dur: 0.12 }); tone(784, { dur: 0.16, delay: 0.09 }); },
  denied() { tone(196, { type: 'square', dur: 0.16, gain: 0.07 }); tone(147, { type: 'square', dur: 0.22, gain: 0.07, delay: 0.13 }); },
  valve() {
    tone(90, { type: 'sawtooth', dur: 1.3, gain: 0.06, slideTo: 55 });
    noiseBurst({ dur: 1.4, gain: 0.05, lowpass: 500 });
    tone(1175, { dur: 0.3, delay: 1.15, gain: 0.08 });
  },
  fill() { noiseBurst({ dur: 1.1, gain: 0.14, lowpass: 2200 }); tone(392, { dur: 0.5, slideTo: 587, gain: 0.05 }); },
  bloom() { [523, 659, 784, 1047].forEach((f, i) => tone(f, { dur: 0.55, delay: i * 0.16, gain: 0.12 })); },
  key(digit) { tone(700 + Number(digit) * 45, { type: 'square', dur: 0.09, gain: 0.06 }); },
  safeOpen() {
    tone(131, { type: 'triangle', dur: 0.5, gain: 0.22 });
    noiseBurst({ dur: 0.35, gain: 0.16, lowpass: 700 });
    [659, 880, 1319].forEach((f, i) => tone(f, { dur: 0.4, delay: 0.25 + i * 0.13 }));
  },
  snip() { noiseBurst({ dur: 0.12, gain: 0.2, lowpass: 5000 }); noiseBurst({ dur: 0.12, gain: 0.18, delay: 0.22, lowpass: 5000 }); },
  dial() { tone(220, { type: 'triangle', dur: 0.7, gain: 0.14, slideTo: 440 }); },
  door() {
    tone(98, { type: 'sawtooth', dur: 1.6, gain: 0.05, slideTo: 65 });
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, { dur: 0.9, delay: 0.5 + i * 0.18, gain: 0.11 }));
  },
  hint() { tone(880, { dur: 0.25, gain: 0.09 }); tone(1175, { dur: 0.35, delay: 0.14, gain: 0.09 }); },
};

export function playSound(name, arg) {
  try { SOUNDS[name]?.(arg); } catch { /* sound is decoration, never fatal */ }
}
