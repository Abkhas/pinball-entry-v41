// THE SPICE ROAD — audio.js
// Synthesised WebAudio only: flipper snap, bumper thock, ramp chime, jackpot.
// No commercial music, no network, never blocks load.
let ac = null;
function ctx() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  return ac;
}
export function blip(freq, dur, type = 'sine', gain = 0.08) {
  const a = ctx(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g); g.connect(a.destination);
  o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  flipper: () => blip(320, 0.07, 'square', 0.05),
  bumper: () => blip(180, 0.12, 'triangle', 0.12),
  ramp: () => { blip(520, 0.1); setTimeout(() => blip(780, 0.14), 70); },
  jackpot: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.2), i * 90)); },
  drain: () => blip(110, 0.3, 'sawtooth', 0.06),
};
